import { clerkClient } from "@clerk/nextjs/server";
import { getDodoClient, getDodoPlanForProductId } from "@/lib/dodo";
import { hasPremiumAccess } from "@/lib/premium";
import type { UnwrapWebhookEvent } from "dodopayments/resources/webhooks/webhooks";
import { NextResponse } from "next/server";

type SubscriptionWebhookEvent = Extract<
  UnwrapWebhookEvent,
  { type: `subscription.${string}` }
>;

type BillingMetadata = {
  dodoSubscriptionId?: unknown;
  dodoSubscriptionCreatedAt?: unknown;
  dodoLastEventTimestamp?: unknown;
  dodoLastWebhookId?: unknown;
};

function isSubscriptionWebhookEvent(
  event: UnwrapWebhookEvent,
): event is SubscriptionWebhookEvent {
  return event.type.startsWith("subscription.");
}

async function syncPremiumList(email: string, hasAccess: boolean) {
  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_PREMIUM_LIST_ID);
  if (!apiKey || !Number.isInteger(listId) || listId <= 0) {
    throw new Error("Brevo premium-list configuration is invalid");
  }

  const response = hasAccess
    ? await fetch("https://api.brevo.com/v3/contacts", {
        method: "POST",
        headers: {
          "api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          listIds: [listId],
          updateEnabled: true,
        }),
      })
    : await fetch(
        `https://api.brevo.com/v3/contacts/${encodeURIComponent(email)}`,
        {
          method: "PUT",
          headers: {
            "api-key": apiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ unlinkListIds: [listId] }),
        },
      );

  if (!response.ok && !(response.status === 404 && !hasAccess)) {
    throw new Error(`Brevo contacts API returned HTTP ${response.status}`);
  }
}

export async function POST(request: Request) {
  const webhookKey = process.env.DODO_PAYMENTS_WEBHOOK_KEY;
  if (!webhookKey || !process.env.DODO_PAYMENTS_API_KEY) {
    console.error("Dodo webhook configuration is incomplete");
    return NextResponse.json(
      { error: "Dodo webhook configuration is incomplete." },
      { status: 500 },
    );
  }

  let dodo: ReturnType<typeof getDodoClient>;
  try {
    dodo = getDodoClient();
  } catch (error) {
    console.error(
      "Dodo environment configuration is invalid",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Dodo webhook configuration is invalid." },
      { status: 500 },
    );
  }

  const webhookId = request.headers.get("webhook-id");
  const webhookTimestamp = request.headers.get("webhook-timestamp");
  const webhookSignature = request.headers.get("webhook-signature");
  if (!webhookId || !webhookTimestamp || !webhookSignature) {
    return NextResponse.json(
      { error: "Missing Dodo webhook signature headers." },
      { status: 400 },
    );
  }

  const rawBody = await request.text();
  let event: UnwrapWebhookEvent;
  try {
    event = dodo.webhooks.unwrap(rawBody, {
      headers: {
        "webhook-id": webhookId,
        "webhook-timestamp": webhookTimestamp,
        "webhook-signature": webhookSignature,
      },
      key: webhookKey,
    });
  } catch {
    console.error("Dodo webhook signature verification failed");
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  if (!isSubscriptionWebhookEvent(event)) {
    return NextResponse.json({ received: true });
  }

  let subscription;
  try {
    subscription = await dodo.subscriptions.retrieve(event.data.subscription_id);
  } catch (error) {
    console.error(
      "Unable to retrieve Dodo subscription",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Subscription state could not be verified." },
      { status: 502 },
    );
  }

  let membershipPlan;
  try {
    membershipPlan = getDodoPlanForProductId(subscription.product_id);
  } catch (error) {
    console.error(
      "Dodo product mapping is ambiguous",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Dodo product configuration is invalid." },
      { status: 500 },
    );
  }

  if (!membershipPlan) {
    return NextResponse.json({ received: true, ignored: true });
  }

  const clerkUserId = subscription.metadata?.clerk_user_id;
  if (typeof clerkUserId !== "string" || !clerkUserId) {
    console.error("Dodo subscription is missing its Clerk user reference");
    return NextResponse.json(
      { error: "Subscription is not linked to a Clerk user." },
      { status: 400 },
    );
  }

  const eventTime = Date.parse(event.timestamp);
  if (!Number.isFinite(eventTime)) {
    return NextResponse.json(
      { error: "Dodo webhook timestamp is invalid." },
      { status: 400 },
    );
  }

  const status = subscription.status;
  const accessUntil =
    status === "past_due"
      ? event.data.past_due_ends_at || subscription.next_billing_date
      : subscription.next_billing_date;
  const accessUntilTime = Date.parse(accessUntil);
  const isPaidStatus =
    (["active", "past_due"].includes(status) ||
      (status === "cancelled" && subscription.cancel_at_next_billing_date)) &&
    Number.isFinite(accessUntilTime) &&
    accessUntilTime > Date.now();

  try {
    const clerk = await clerkClient();
    const user = await clerk.users.getUser(clerkUserId);
    const previousBilling = (user.privateMetadata || {}) as BillingMetadata;
    const previousSubscriptionCreatedAt =
      typeof previousBilling.dodoSubscriptionCreatedAt === "string"
        ? Date.parse(previousBilling.dodoSubscriptionCreatedAt)
        : Number.NaN;
    const subscriptionCreatedAt = Date.parse(subscription.created_at);
    const isDifferentOlderSubscription =
      typeof previousBilling.dodoSubscriptionId === "string" &&
      previousBilling.dodoSubscriptionId !== event.data.subscription_id &&
      Number.isFinite(previousSubscriptionCreatedAt) &&
      Number.isFinite(subscriptionCreatedAt) &&
      subscriptionCreatedAt < previousSubscriptionCreatedAt;
    const isOlderEventForCurrentSubscription =
      previousBilling.dodoSubscriptionId === event.data.subscription_id &&
      typeof previousBilling.dodoLastEventTimestamp === "string" &&
      Date.parse(previousBilling.dodoLastEventTimestamp) > eventTime;

    if (
      previousBilling.dodoLastWebhookId === webhookId ||
      isDifferentOlderSubscription ||
      isOlderEventForCurrentSubscription
    ) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const email = user.emailAddresses.find(
      (address) => address.id === user.primaryEmailAddressId,
    )?.emailAddress;
    if (!email) {
      console.error("Clerk user has no primary email address for Brevo sync");
      return NextResponse.json(
        { error: "User has no primary email address." },
        { status: 500 },
      );
    }

    const hasAccess = isPaidStatus && hasPremiumAccess(
      { tier: membershipPlan.plan, premiumUntil: accessUntil },
    );

    await clerk.users.updateUserMetadata(clerkUserId, {
      publicMetadata: {
        tier: hasAccess ? membershipPlan.plan : "free",
        premiumUntil: hasAccess ? accessUntil : null,
      },
    });

    await syncPremiumList(email, hasAccess);

    await clerk.users.updateUserMetadata(clerkUserId, {
      privateMetadata: {
        dodoSubscriptionId: event.data.subscription_id,
        dodoSubscriptionCreatedAt: subscription.created_at,
        dodoLastEventTimestamp: event.timestamp,
        dodoLastWebhookId: webhookId,
      },
    });
  } catch (error) {
    console.error(
      "Unable to synchronize Dodo membership",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Membership synchronization failed." },
      { status: 502 },
    );
  }

  return NextResponse.json({ received: true });
}

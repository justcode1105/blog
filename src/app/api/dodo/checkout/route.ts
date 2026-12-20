import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  assertDodoProductMatchesPlan,
  getDodoClient,
  getDodoProductId,
  isDodoCheckoutEnabled,
} from "@/lib/dodo";
import { hasPremiumAccess } from "@/lib/premium";
import type { BillingInterval, PaidPlan } from "@/lib/pricing";

function isCheckoutRequest(
  value: unknown,
): value is { plan: PaidPlan; interval: BillingInterval } {
  if (typeof value !== "object" || value === null) return false;
  const body = value as Record<string, unknown>;
  return (
    (body.plan === "supporter" || body.plan === "premium") &&
    (body.interval === "month" || body.interval === "year")
  );
}

export async function POST(request: Request) {
  if (!isDodoCheckoutEnabled()) {
    return NextResponse.json(
      { error: "Membership checkout is not enabled." },
      { status: 503 },
    );
  }

  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in to subscribe." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
  }

  if (!isCheckoutRequest(body)) {
    return NextResponse.json({ error: "Select a valid membership plan." }, { status: 400 });
  }

  const productId = getDodoProductId(body.plan, body.interval);
  if (!productId) {
    return NextResponse.json(
      { error: "This membership plan is not configured for checkout." },
      { status: 503 },
    );
  }

  const clerk = await clerkClient();
  const user = await clerk.users.getUser(userId);
  if (hasPremiumAccess(user.publicMetadata)) {
    return NextResponse.json(
      { error: "Your premium membership is already active." },
      { status: 409 },
    );
  }

  const primaryEmail = user.emailAddresses.find(
    (address) => address.id === user.primaryEmailAddressId,
  );
  if (
    !primaryEmail ||
    primaryEmail.verification?.status !== "verified"
  ) {
    return NextResponse.json(
      { error: "A verified email address is required to subscribe." },
      { status: 400 },
    );
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  let siteOrigin: string;
  try {
    if (!siteUrl) throw new Error("NEXT_PUBLIC_SITE_URL is not configured");
    const parsedSiteUrl = new URL(siteUrl);
    if (process.env.NODE_ENV === "production" && parsedSiteUrl.protocol !== "https:") {
      throw new Error("Production site URL must use HTTPS");
    }
    siteOrigin = parsedSiteUrl.origin;
  } catch {
    return NextResponse.json(
      { error: "The site URL is not configured correctly." },
      { status: 500 },
    );
  }

  const requestOrigin = request.headers.get("origin");
  if (requestOrigin && requestOrigin !== siteOrigin) {
    return NextResponse.json({ error: "Invalid checkout origin." }, { status: 403 });
  }

  try {
    const dodo = getDodoClient();
    const product = await dodo.products.retrieve(productId);
    assertDodoProductMatchesPlan(product, body.plan, body.interval);

    const checkout = await dodo.checkoutSessions.create({
      product_cart: [{ product_id: product.product_id, quantity: 1 }],
      customer: {
        email: primaryEmail.emailAddress,
        name: [user.firstName, user.lastName].filter(Boolean).join(" ") || undefined,
      },
      return_url: new URL("/pricing?checkout=complete", siteOrigin).toString(),
      cancel_url: new URL("/pricing?checkout=cancelled", siteOrigin).toString(),
      metadata: {
        clerk_user_id: userId,
        membership_plan: body.plan,
        billing_interval: body.interval,
      },
    });

    if (!checkout.checkout_url || new URL(checkout.checkout_url).protocol !== "https:") {
      console.error("Dodo checkout session did not include a checkout URL");
      return NextResponse.json(
        { error: "Dodo returned an invalid checkout URL." },
        { status: 502 },
      );
    }

    return NextResponse.json({ checkoutUrl: checkout.checkout_url });
  } catch (error) {
    console.error(
      "Unable to create Dodo checkout session",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Checkout could not be started." },
      { status: 502 },
    );
  }
}

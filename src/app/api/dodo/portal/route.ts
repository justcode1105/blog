import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getDodoClient } from "@/lib/dodo";

export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in to manage your subscription." }, { status: 401 });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  let returnUrl: string;
  try {
    if (!siteUrl) throw new Error("NEXT_PUBLIC_SITE_URL is not configured");
    const parsedSiteUrl = new URL(siteUrl);
    if (process.env.NODE_ENV === "production" && parsedSiteUrl.protocol !== "https:") {
      throw new Error("Production site URL must use HTTPS");
    }
    returnUrl = new URL("/pricing", parsedSiteUrl.origin).toString();
  } catch {
    return NextResponse.json(
      { error: "The site URL is not configured correctly." },
      { status: 500 },
    );
  }

  try {
    const clerk = await clerkClient();
    const user = await clerk.users.getUser(userId);
    const subscriptionId = user.privateMetadata.dodoSubscriptionId;
    if (typeof subscriptionId !== "string" || !subscriptionId) {
      return NextResponse.json(
        { error: "No linked subscription was found." },
        { status: 404 },
      );
    }

    const dodo = getDodoClient();
    const subscription = await dodo.subscriptions.retrieve(subscriptionId);
    if (subscription.metadata?.clerk_user_id !== userId) {
      console.error("Dodo subscription ownership did not match the signed-in user");
      return NextResponse.json(
        { error: "The linked subscription could not be verified." },
        { status: 403 },
      );
    }

    const portal = await dodo.customers.customerPortal.create(
      subscription.customer.customer_id,
      { return_url: returnUrl },
    );
    if (!portal.link || new URL(portal.link).protocol !== "https:") {
      throw new Error("Dodo did not return a valid customer portal URL");
    }
    return NextResponse.json({ portalUrl: portal.link });
  } catch (error) {
    console.error(
      "Unable to open Dodo customer portal",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Subscription management could not be opened." },
      { status: 502 },
    );
  }
}

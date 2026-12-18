import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getDodoClient } from "@/lib/dodo";
import { hasPremiumAccess } from "@/lib/premium";

export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in to subscribe." }, { status: 401 });
  }

  const productId = process.env.DODO_PREMIUM_PRODUCT_ID;
  if (!productId) {
    return NextResponse.json(
      { error: "The monthly Dodo product is not configured." },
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

  const email = user.emailAddresses.find(
    (address) => address.id === user.primaryEmailAddressId,
  )?.emailAddress;
  if (!email) {
    return NextResponse.json(
      { error: "A verified email address is required to subscribe." },
      { status: 400 },
    );
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  let returnUrl: string;
  try {
    returnUrl = new URL("/pricing?checkout=complete", siteUrl).toString();
  } catch {
    return NextResponse.json(
      { error: "The site URL is invalid." },
      { status: 500 },
    );
  }

  try {
    const checkout = await getDodoClient().checkoutSessions.create({
      product_cart: [{ product_id: productId, quantity: 1 }],
      customer: {
        email,
        name: [user.firstName, user.lastName].filter(Boolean).join(" ") || undefined,
      },
      return_url: returnUrl,
      metadata: { clerk_user_id: userId },
    });

    if (!checkout.checkout_url) {
      console.error("Dodo checkout session did not include a checkout URL");
      return NextResponse.json(
        { error: "Dodo did not return a checkout URL." },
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

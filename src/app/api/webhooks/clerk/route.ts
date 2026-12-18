import { verifyWebhook } from "@clerk/nextjs/webhooks";
import type { NextRequest } from "next/server";
import { requestNewsletterDoubleOptIn } from "@/lib/brevo-newsletter";

export async function POST(request: NextRequest) {
  let event;
  try {
    event = await verifyWebhook(request);
  } catch {
    console.error("Clerk webhook verification failed");
    return new Response("Verification failed", { status: 400 });
  }

  if (
    event.type !== "user.created" ||
    event.data.unsafe_metadata?.newsletter !== true
  ) {
    return new Response("OK", { status: 200 });
  }

  const { email_addresses, primary_email_address_id } = event.data;
  const email = email_addresses.find(
    (address) => address.id === primary_email_address_id,
  )?.email_address;

  if (!email) {
    console.error("Newsletter signup has no primary email address");
    return new Response("Missing primary email address", { status: 500 });
  }

  try {
    await requestNewsletterDoubleOptIn(email);
  } catch (error) {
    console.error(
      "Brevo newsletter double opt-in failed",
      error instanceof Error ? error.message : "Unknown error",
    );
    return new Response("Brevo request failed", { status: 500 });
  }

  return new Response("OK", { status: 200 });
}

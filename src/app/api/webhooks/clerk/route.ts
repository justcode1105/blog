import { verifyWebhook } from "@clerk/nextjs/webhooks";
import type { NextRequest } from "next/server";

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

  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  if (!apiKey || !Number.isInteger(listId) || listId <= 0) {
    console.error("Brevo contact configuration is invalid");
    return new Response("Brevo configuration is invalid", { status: 500 });
  }

  let brevoResponse: Response;
  try {
    brevoResponse = await fetch("https://api.brevo.com/v3/contacts", {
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
    });
  } catch {
    console.error("Brevo contact request failed before receiving a response");
    return new Response("Brevo request failed", { status: 500 });
  }

  if (!brevoResponse.ok) {
    console.error(`Brevo contacts API returned status ${brevoResponse.status}`);
    return new Response("Brevo contact creation failed", { status: 500 });
  }

  return new Response("OK", { status: 200 });
}

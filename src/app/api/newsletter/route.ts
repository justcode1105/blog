import { NextResponse } from "next/server";
import { checkNewsletterRateLimit } from "@/lib/newsletter-rate-limit";
import { requestNewsletterDoubleOptIn } from "@/lib/brevo-newsletter";

const acceptedResponse = {
  message: "If the address can receive email, a confirmation message is on its way.",
};

export async function POST(request: Request) {
  let payload: { email?: unknown; companyWebsite?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (typeof payload.companyWebsite === "string" && payload.companyWebsite.trim()) {
    return NextResponse.json(acceptedResponse);
  }
  if (
    typeof payload.email !== "string" ||
    payload.email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)
  ) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const address =
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  try {
    if (!(await checkNewsletterRateLimit(address))) {
      return NextResponse.json(
        { error: "Please wait before trying again." },
        { status: 429 },
      );
    }
  } catch (error) {
    console.error(
      "Newsletter rate limiter failed",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Newsletter signup is temporarily unavailable." },
      { status: 503 },
    );
  }

  try {
    await requestNewsletterDoubleOptIn(payload.email.trim().toLowerCase());
    return NextResponse.json(acceptedResponse);
  } catch (error) {
    console.error(
      "Brevo newsletter double opt-in failed",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Newsletter signup is temporarily unavailable." },
      { status: 502 },
    );
  }
}

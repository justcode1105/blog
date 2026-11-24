import { NextResponse } from "next/server";
import { Resend } from "resend";

type NewsletterBody = {
  email?: unknown;
  consent?: unknown;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: NewsletterBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  if (
    typeof body.email !== "string" ||
    body.email.length > 254 ||
    !EMAIL_PATTERN.test(body.email)
  ) {
    return NextResponse.json(
      { success: false, error: "Enter a valid email address." },
      { status: 400 },
    );
  }

  if (body.consent !== true) {
    return NextResponse.json(
      { success: false, error: "Please confirm that you want to receive newsletter emails." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not configured");
    return NextResponse.json(
      { success: false, error: "Newsletter subscriptions are temporarily unavailable." },
      { status: 503 },
    );
  }

  const resend = new Resend(apiKey);
  const segmentId = process.env.RESEND_SEGMENT_ID?.trim();

  try {
    const { data, error } = await resend.contacts.create({
      email: body.email.trim().toLowerCase(),
      unsubscribed: false,
      ...(segmentId ? { segments: [{ id: segmentId }] } : {}),
    });

    if (error) {
      const duplicate = /already|duplicate|exists/i.test(error.message);
      if (duplicate) {
        return NextResponse.json({ success: true });
      }

      console.error("Resend newsletter subscription failed", error);
      return NextResponse.json(
        { success: false, error: "Could not subscribe. Please try again." },
        { status: 502 },
      );
    }

    if (data?.id) {
      const from = process.env.RESEND_FROM_EMAIL || "The DevBlog <newsletter@thedevblog.tech>";
      const welcome = await resend.emails.send({
        from,
        to: body.email.trim().toLowerCase(),
        subject: "Welcome to The DevBlog",
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;color:#0f172a">
            <h1>Welcome to The DevBlog</h1>
            <p>Thanks for subscribing. We’ll send useful articles, practical ideas, and thoughtful stories without the noise.</p>
            <p><a href="${process.env.NEXT_PUBLIC_SITE_URL || "https://www.thedevblog.tech"}" style="display:inline-block;background:#0f172a;color:#fff;padding:12px 16px;text-decoration:none">Read the latest stories</a></p>
            <p style="font-size:13px;color:#64748b">You can unsubscribe from any future newsletter email.</p>
          </div>
        `,
        text: `Welcome to The DevBlog.\n\nThanks for subscribing. Read the latest stories at ${process.env.NEXT_PUBLIC_SITE_URL || "https://www.thedevblog.tech"}.\n\nYou can unsubscribe from any future newsletter email.`,
      });
      if (welcome.error) {
        console.error("Unable to send welcome newsletter email", welcome.error);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Resend newsletter subscription failed", error);
    return NextResponse.json(
      { success: false, error: "Could not subscribe. Please try again." },
      { status: 502 },
    );
  }
}

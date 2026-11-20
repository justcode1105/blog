import { isValidSignature } from "@sanity/webhook";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

type SanityWebhookPayload = {
  _id?: string;
  slug?: { current?: string };
};

export async function POST(request: NextRequest) {
  const secret =
    process.env.SANITY_WEBHOOK_SECRET ||
    process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "SANITY_WEBHOOK_SECRET is not configured" },
      { status: 500 },
    );
  }

  const signature = request.headers.get("sanity-webhook-signature");
  const rawBody = await request.text();

  if (!signature || !(await isValidSignature(rawBody, signature, secret))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: SanityWebhookPayload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  revalidateTag("sanity", "max");
  revalidateTag("posts", "max");

  const slug = payload.slug?.current;
  if (slug) {
    revalidateTag(`post:${slug}`, "max");
    revalidatePath(`/blog/${slug}`);
  }

  revalidatePath("/");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({
    revalidated: true,
    slug: slug ?? null,
  });
}

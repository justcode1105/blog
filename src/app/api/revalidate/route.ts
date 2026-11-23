import { isValidSignature } from "@sanity/webhook";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "next-sanity";
import { Resend } from "resend";
import { apiVersion, dataset, isSanityConfigured, projectId } from "../../../../sanity/env";

type SanityWebhookPayload = {
  _id?: string;
  slug?: { current?: string };
};

type PublishedPost = {
  _id: string;
  title: string;
  excerpt?: string;
  publishedAt?: string;
  newsletterSentAt?: string;
  slug?: { current?: string };
};

async function sendArticleNewsletter(post: PublishedPost) {
  const apiKey = process.env.RESEND_API_KEY;
  const segmentId = process.env.RESEND_SEGMENT_ID?.trim();
  if (!apiKey || !segmentId) return;
  if (!post.publishedAt || post.newsletterSentAt) return;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.thedevblog.tech";
  const articleUrl = `${siteUrl}/blog/${post.slug?.current}`;
  const resend = new Resend(apiKey);
  const from = process.env.RESEND_FROM_EMAIL || "The DevBlog <newsletter@thedevblog.tech>";
  const subject = `New story: ${post.title}`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;color:#0f172a">
      <p style="font-size:13px;text-transform:uppercase;letter-spacing:.12em;color:#2563eb">New from The DevBlog</p>
      <h1 style="margin-bottom:12px">${post.title}</h1>
      ${post.excerpt ? `<p style="font-size:17px;line-height:1.6;color:#475569">${post.excerpt}</p>` : ""}
      <p><a href="${articleUrl}" style="display:inline-block;background:#0f172a;color:#fff;padding:12px 16px;text-decoration:none">Read the article</a></p>
    </div>
  `;

  const broadcast = await resend.broadcasts.create({
    segmentId,
    from,
    subject,
    name: `New article: ${post.title}`,
    previewText: post.excerpt || "Read the latest story from The DevBlog.",
    html,
    text: `${post.title}\n\n${post.excerpt || ""}\n\nRead it at ${articleUrl}`,
    send: true,
  });

  if (broadcast.error) {
    console.error("Unable to send article newsletter", broadcast.error);
    return;
  }

  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (isSanityConfigured && token) {
    const writeClient = createClient({
      projectId,
      dataset,
      apiVersion,
      token,
      useCdn: false,
    });
    await writeClient.patch(post._id).set({ newsletterSentAt: new Date().toISOString() }).commit();
  }
}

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

  if (isSanityConfigured && payload._id) {
    try {
      const readClient = createClient({
        projectId,
        dataset,
        apiVersion,
        useCdn: false,
      });
      const post = await readClient.fetch<PublishedPost | null>(
        `*[_type == "post" && _id == $id][0]{_id,title,excerpt,publishedAt,newsletterSentAt,slug}`,
        { id: payload._id },
      );
      if (post) await sendArticleNewsletter(post);
    } catch (error) {
      console.error("Unable to process article newsletter", error);
    }
  }

  return NextResponse.json({
    revalidated: true,
    slug: slug ?? null,
  });
}

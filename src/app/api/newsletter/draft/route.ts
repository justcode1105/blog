import { NextResponse } from "next/server";
import { isSanityConfigured } from "../../../../../sanity/env";
import { client } from "../../../../../sanity/lib/client";

type NewsletterPost = {
  title: string;
  excerpt?: string | null;
  slug: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildHtmlContent(posts: NewsletterPost[], siteUrl: URL) {
  const postRows = posts
    .map((post) => {
      const url = new URL(`/blog/${encodeURIComponent(post.slug)}`, siteUrl).toString();

      return `<tr>
        <td style="padding:20px 0;border-bottom:1px solid #e2e8f0;">
          <h2 style="margin:0 0 8px;font-size:20px;line-height:1.35;color:#0f172a;">${escapeHtml(post.title)}</h2>
          ${post.excerpt ? `<p style="margin:0 0 12px;font-size:16px;line-height:1.6;color:#475569;">${escapeHtml(post.excerpt)}</p>` : ""}
          <a href="${escapeHtml(url)}" style="color:#2563eb;font-size:16px;font-weight:600;">Read more</a>
        </td>
      </tr>`;
    })
    .join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>This week on The DevBlog</title>
  </head>
  <body style="margin:0;padding:24px 12px;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;padding:24px;">
      <tr>
        <td>
          <h1 style="margin:0;font-size:24px;line-height:1.3;color:#0f172a;">This week on The DevBlog</h1>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            ${postRows}
          </table>
          <p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#64748b;">
            You received this email because you subscribed to The DevBlog.
            <a href="{{ unsubscribe }}" style="color:#475569;">Unsubscribe</a>
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function POST(request: Request) {
  const newsletterSecret = process.env.NEWSLETTER_SECRET;
  if (
    !newsletterSecret ||
    request.headers.get("authorization") !== `Bearer ${newsletterSecret}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSanityConfigured) {
    return NextResponse.json(
      { error: "Sanity is not configured." },
      { status: 503 },
    );
  }

  const now = new Date();
  const since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  let posts: NewsletterPost[];
  try {
    posts = await client.fetch<NewsletterPost[]>(
      `*[
        _type == "post" &&
        !(_id in path("drafts.**")) &&
        defined(title) &&
        defined(slug.current) &&
        coalesce(publishedAt, _createdAt) >= $since &&
        coalesce(publishedAt, _createdAt) <= $now
      ]
      | order(coalesce(publishedAt, _createdAt) desc)[0...5]{
        title,
        excerpt,
        "slug": slug.current
      }`,
      { since: since.toISOString(), now: now.toISOString() },
    );
  } catch {
    console.error("Newsletter draft could not fetch posts from Sanity");
    return NextResponse.json(
      { error: "Could not fetch recent posts from Sanity." },
      { status: 502 },
    );
  }

  if (posts.length === 0) {
    return NextResponse.json({
      message: "No posts were published in the last 7 days; no campaign was created.",
    });
  }

  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.NEWSLETTER_SENDER_EMAIL;
  const listId = Number(process.env.BREVO_LIST_ID);
  if (!apiKey || !senderEmail || !Number.isInteger(listId) || listId <= 0) {
    return NextResponse.json(
      { error: "Brevo campaign configuration is incomplete." },
      { status: 500 },
    );
  }

  let siteUrl: URL;
  try {
    siteUrl = new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "https://www.thedevblog.tech",
    );
    if (!siteUrl.hostname) throw new Error("Missing hostname");
    siteUrl.protocol = "https:";
    siteUrl.username = "";
    siteUrl.password = "";
    siteUrl.pathname = "/";
    siteUrl.search = "";
    siteUrl.hash = "";
  } catch {
    return NextResponse.json(
      { error: "The site URL is invalid." },
      { status: 500 },
    );
  }

  let brevoResponse: Response;
  try {
    brevoResponse = await fetch("https://api.brevo.com/v3/emailCampaigns", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: `The DevBlog weekly newsletter - ${now.toISOString().slice(0, 10)}`,
        subject: "This week on The DevBlog",
        sender: { name: "The DevBlog", email: senderEmail },
        htmlContent: buildHtmlContent(posts, siteUrl),
        recipients: { listIds: [listId] },
      }),
    });
  } catch {
    console.error("Newsletter draft request failed before receiving a Brevo response");
    return NextResponse.json(
      { error: "Could not reach Brevo to create the draft campaign." },
      { status: 502 },
    );
  }

  if (!brevoResponse.ok) {
    console.error(`Brevo email campaign API returned status ${brevoResponse.status}`);
    return NextResponse.json(
      { error: `Brevo could not create the draft campaign (HTTP ${brevoResponse.status}).` },
      { status: 502 },
    );
  }

  let campaign: unknown;
  try {
    campaign = await brevoResponse.json();
  } catch {
    return NextResponse.json(
      { error: "Brevo returned an unreadable campaign response." },
      { status: 502 },
    );
  }

  if (
    typeof campaign !== "object" ||
    campaign === null ||
    !("id" in campaign) ||
    (typeof campaign.id !== "number" && typeof campaign.id !== "string")
  ) {
    return NextResponse.json(
      { error: "Brevo returned a campaign response without an ID." },
      { status: 502 },
    );
  }

  return NextResponse.json({ campaignId: campaign.id });
}

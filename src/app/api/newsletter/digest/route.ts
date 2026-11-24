import { NextRequest, NextResponse } from "next/server";
import { createClient } from "next-sanity";
import { Resend } from "resend";
import { apiVersion, dataset, isSanityConfigured, projectId } from "../../../../../sanity/env";

type DigestPost = {
  title: string;
  excerpt?: string;
  publishedAt?: string;
  slug?: { current?: string };
};

export async function POST(request: NextRequest) {
  const cronSecret = process.env.NEWSLETTER_CRON_SECRET;
  if (cronSecret) {
    const authorization = request.headers.get("authorization");
    const isVercelCron = request.headers.get("x-vercel-cron") === "1";
    if (!isVercelCron && authorization !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const apiKey = process.env.RESEND_API_KEY;
  const segmentId = process.env.RESEND_SEGMENT_ID?.trim();
  if (!apiKey || !segmentId || !isSanityConfigured) {
    return NextResponse.json(
      { success: false, error: "Newsletter digest is not configured" },
      { status: 503 },
    );
  }

  const readClient = createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: false,
  });

  try {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const posts = await readClient.fetch<DigestPost[]>(
      `*[_type == "post" && publishedAt >= $since] | order(publishedAt desc)[0...10]{title,excerpt,publishedAt,slug}`,
      { since },
    );

    if (!posts.length) {
      return NextResponse.json({ success: true, sent: false, reason: "No posts this week" });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.thedevblog.tech";
    const items = posts.map((post) => {
      const url = `${siteUrl}/blog/${post.slug?.current}`;
      return `
        <article style="border-top:1px solid #e2e8f0;padding:18px 0">
          <h2 style="margin:0 0 8px;font-size:22px"><a href="${url}" style="color:#0f172a;text-decoration:none">${post.title}</a></h2>
          ${post.excerpt ? `<p style="margin:0 0 12px;line-height:1.6;color:#475569">${post.excerpt}</p>` : ""}
          <a href="${url}" style="color:#2563eb;text-decoration:none;font-weight:bold">Read article</a>
        </article>
      `;
    }).join("");

    const resend = new Resend(apiKey);
    const from = process.env.RESEND_FROM_EMAIL || "The DevBlog <newsletter@thedevblog.tech>";
    const subject = "This week on The DevBlog";
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;color:#0f172a">
        <p style="font-size:13px;text-transform:uppercase;letter-spacing:.12em;color:#2563eb">Weekly digest</p>
        <h1>This week on The DevBlog</h1>
        ${items}
      </div>
    `;

    const broadcast = await resend.broadcasts.create({
      segmentId,
      from,
      subject,
      name: `Weekly digest: ${new Date().toISOString().slice(0, 10)}`,
      previewText: "The latest useful stories from The DevBlog.",
      html,
      text: posts.map((post) => `${post.title}\n${siteUrl}/blog/${post.slug?.current}`).join("\n\n"),
      send: true,
    });

    if (broadcast.error) {
      console.error("Unable to send weekly newsletter digest", broadcast.error);
      return NextResponse.json(
        { success: false, error: "Digest could not be sent" },
        { status: 502 },
      );
    }

    return NextResponse.json({ success: true, sent: true, postCount: posts.length });
  } catch (error) {
    console.error("Unable to create weekly newsletter digest", error);
    return NextResponse.json(
      { success: false, error: "Digest could not be created" },
      { status: 500 },
    );
  }
}

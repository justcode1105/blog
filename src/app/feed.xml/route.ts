import { getPostCategory } from "@/lib/categories";
import { getPosts } from "@/lib/posts";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.thedevblog.tech";
  const posts = await getPosts();
  const items = posts.slice(0, 50).map((post) => {
    const url = new URL(`/blog/${post.slug.current}`, siteUrl).toString();
    const publishedAt = post.publishedAt ? new Date(post.publishedAt) : null;
    const pubDate =
      publishedAt && !Number.isNaN(publishedAt.getTime())
        ? `<pubDate>${publishedAt.toUTCString()}</pubDate>`
        : "";

    return `<item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(post.excerpt || post.title)}</description>
      <category>${escapeXml(getPostCategory(post).name)}</category>
      ${pubDate}
    </item>`;
  });

  const feedUrl = new URL("/feed.xml", siteUrl).toString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>The DevBlog</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>Security, cloud, AI, and developer-tool news for developers, with practical steps for what to check, patch, or build.</description>
    <language>en</language>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    ${items.join("\n")}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}

import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../sanity/lib/client";
import { isSanityConfigured } from "../../sanity/env";

type SitemapPost = {
  slug: { current: string };
  publishedAt?: string;
  tags?: string[];
};

function slugifyCategory(category: string) {
  return category
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife({ revalidate: 120, expire: 300 });
  cacheTag("sanity", "posts");

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.thedevblog.tech";
  const posts = isSanityConfigured
    ? await client.fetch<SitemapPost[]>(
        `*[_type == "post" && defined(slug.current)] | order(publishedAt desc){slug,publishedAt,tags}`,
      )
    : [];
  const categories = Array.from(
    new Set(posts.flatMap((post) => (post.tags || []).map(slugifyCategory))),
  );

  return [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...["latest", "trending", "more-stories", "topics", "about", "contact", "privacy", "terms", "cookie-policy"].map((path) => ({
      url: `${siteUrl}/${path}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...categories.map((category) => ({
      url: `${siteUrl}/topics/${category}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...posts.map((post) => ({
      url: `${siteUrl}/blog/${post.slug.current}`,
      lastModified: post.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}

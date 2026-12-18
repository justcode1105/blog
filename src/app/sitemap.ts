import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../sanity/lib/client";
import { isSanityConfigured } from "../../sanity/env";
import { getCategories } from "@/lib/posts";

type SitemapPost = {
  title: string;
  slug: { current: string };
  publishedAt?: string;
  _updatedAt?: string;
  category?: string;
  tags?: string[];
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife({ revalidate: 120, expire: 300 });
  cacheTag("sanity", "posts");

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.thedevblog.tech";
  const posts = isSanityConfigured
    ? await client.fetch<SitemapPost[]>(
        `*[_type == "post" && defined(slug.current)] | order(coalesce(publishedAt,_createdAt) desc){title,slug,"publishedAt":coalesce(publishedAt,_createdAt),_updatedAt,category,tags}`,
      )
    : [];
  const categories = getCategories(posts);

  return [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...["latest", "trending", "topics", "about", "pricing", "faq", "editorial-policy", "corrections-policy", "contact", "privacy", "terms", "refund-policy", "cookie-policy"].map((path) => ({
      url: `${siteUrl}/${path}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    {
      url: `${siteUrl}/author/methembe-nyoni`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...categories.map((category) => ({
      url: `${siteUrl}/topics/${category.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...posts.map((post) => ({
      url: `${siteUrl}/blog/${post.slug.current}`,
      lastModified: post._updatedAt || post.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}

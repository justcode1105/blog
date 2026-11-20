import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../sanity/lib/client";
import { isSanityConfigured } from "../../sanity/env";

type SitemapPost = {
  slug: { current: string };
  publishedAt?: string;
};

const demoPosts: SitemapPost[] = [
  { slug: { current: "make-room-for-better-ideas" }, publishedAt: "2026-11-18" },
  { slug: { current: "quiet-advantage-of-consistency" }, publishedAt: "2026-11-10" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife({ revalidate: 120, expire: 300 });
  cacheTag("sanity", "posts");

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://digest.thedevblog.tech";
  const posts = isSanityConfigured
    ? await client.fetch<SitemapPost[]>(
        `*[_type == "post" && defined(slug.current)] | order(publishedAt desc){slug,publishedAt}`,
      )
    : demoPosts;

  return [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...posts.map((post) => ({
      url: `${siteUrl}/blog/${post.slug.current}`,
      lastModified: post.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}

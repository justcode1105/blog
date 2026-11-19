import type { MetadataRoute } from "next";
import { client } from "../../sanity/lib/client";
import { isSanityConfigured } from "../../sanity/env";

type Post = {
  slug: { current: string };
  publishedAt?: string;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  const entries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];

  if (isSanityConfigured) {
    const posts = await client
      .fetch<Post[]>(`*[_type == "post" && defined(slug.current)]{slug,publishedAt}`)
      .catch(() => []);

    entries.push(
      ...posts.map((post) => ({
        url: `${baseUrl}/blog/${post.slug.current}`,
        lastModified: post.publishedAt ? new Date(post.publishedAt) : undefined,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
    );
  } else {
    entries.push({
      url: `${baseUrl}/blog/make-room-for-better-ideas`,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  return entries;
}

import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../sanity/lib/client";
import { isSanityConfigured } from "../../sanity/env";
import type { SanityImageSource } from "@sanity/image-url";
import { getPostCategory, POST_CATEGORIES } from "@/lib/categories";
import type { ImageRights } from "@/lib/image-rights";

export type Post = {
  _id?: string;
  _createdAt?: string;
  title: string;
  slug: { current: string };
  excerpt?: string;
  isPremium?: boolean;
  publishedAt?: string;
  coverImage?: SanityImageSource & ImageRights;
  category?: string;
  tags?: string[];
  views?: number;
  _updatedAt?: string;
  author?: {
    _id?: string;
    name?: string;
  };
};

export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheLife({ revalidate: 120, expire: 300 });
  cacheTag("sanity", "posts");

  if (!isSanityConfigured) return [];
  const now = new Date().toISOString();
  return client.fetch<Post[]>(
    `*[_type == "post" &&
      (publishedAt == null || publishedAt <= $now)]
      | order(coalesce(publishedAt, _createdAt) desc){
        _id,_createdAt,_updatedAt,title,slug,excerpt,isPremium,
        "publishedAt": coalesce(publishedAt, _createdAt),
        coverImage{...,asset->{_id,metadata{dimensions}}},category,tags,views,
        "author": author->{_id,name}
      }`,
    { now },
  );
}

export function slugifyCategory(category: string): string {
  return category
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export type Category = {
  name: string;
  slug: string;
  count: number;
};

export function getCategories(
  posts: Array<{ title?: string; category?: string; tags?: string[] }>,
): Category[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    const slug = getPostCategory(post).slug;
    counts.set(slug, (counts.get(slug) || 0) + 1);
  }

  return POST_CATEGORIES.flatMap((category) => {
    const count = counts.get(category.slug) || 0;
    return count
      ? [{ ...category, count }]
      : [];
  });
}

export function getPostsForCategory(posts: Post[], categorySlug: string): Post[] {
  const normalizedSlug = slugifyCategory(categorySlug);
  return posts.filter((post) => getPostCategory(post).slug === normalizedSlug);
}

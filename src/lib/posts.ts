import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../sanity/lib/client";
import { isSanityConfigured } from "../../sanity/env";

export type Post = {
  _id?: string;
  _createdAt?: string;
  title: string;
  slug: { current: string };
  excerpt?: string;
  publishedAt?: string;
  coverImage?: unknown;
  tags?: string[];
  views?: number;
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
        _id,_createdAt,title,slug,excerpt,publishedAt,coverImage,tags,views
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
  posts: Array<{ tags?: string[] }>,
  minimumCount = 2,
): Category[] {
  const categories = new Map<string, Category>();

  for (const post of posts) {
    const tagsInPost = new Map<string, string>();
    for (const tag of post.tags || []) {
      const name = tag.trim();
      const slug = slugifyCategory(name);
      if (name && slug && !tagsInPost.has(slug)) {
        tagsInPost.set(slug, name);
      }
    }

    for (const [slug, name] of tagsInPost) {
      const existing = categories.get(slug);
      categories.set(slug, {
        name: existing?.name || name,
        slug,
        count: (existing?.count || 0) + 1,
      });
    }
  }

  return Array.from(categories.values())
    .filter((category) => category.count >= minimumCount)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function getPostsForCategory(posts: Post[], categorySlug: string): Post[] {
  const normalizedSlug = slugifyCategory(categorySlug);
  return posts.filter((post) =>
    post.tags?.some((tag) => slugifyCategory(tag) === normalizedSlug),
  );
}

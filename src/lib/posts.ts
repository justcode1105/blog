import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../sanity/lib/client";
import { isSanityConfigured } from "../../sanity/env";

export type Post = {
  _id?: string;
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
  return client.fetch<Post[]>(
    `*[_type == "post"] | order(publishedAt desc){_id,title,slug,excerpt,publishedAt,coverImage,tags,views}`,
  );
}
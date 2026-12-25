import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../sanity/lib/client";
import { isSanityConfigured } from "../../sanity/env";
import { hasImageAsset, urlForAtMost } from "../../sanity/lib/image";
import { HomeCategorySections } from "@/components/HomeCategorySections";
import {
  HomeStoryHighlights,
  type HomeHighlightPost,
} from "@/components/HomeStoryHighlights";
import { Poll } from "@/components/Poll";
import { getCategories, getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/feed.xml" },
  },
};

async function getLatestPollId(): Promise<string | null> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity", "polls");

  if (!isSanityConfigured) return null;
  const poll = await client.fetch<{ _id: string } | null>(
    `*[_type == "poll"] | order(_createdAt desc)[0]{_id}`,
  );
  return poll?._id ?? null;
}

export default async function Home() {
  const allPosts = await getPosts();
  const pollId = await getLatestPollId();
  const recentPosts: HomeHighlightPost[] = allPosts
    .slice(0, 9)
    .map((post) => ({
      ...post,
      heroImageUrl: hasImageAsset(post.coverImage)
        ? urlForAtMost(post.coverImage, 1200, 650)
        : undefined,
      cardImageUrl: hasImageAsset(post.coverImage)
        ? urlForAtMost(post.coverImage, 640, 480)
        : undefined,
    }));
  const featuredSlugs = recentPosts.map((post) => post.slug.current);
  const categoryData = getCategories(allPosts);

  return (
    <main>
      <HomeStoryHighlights
        recentPosts={recentPosts}
        hasMoreStories={allPosts.length > 9}
      />

      {pollId && (
        <section className="mx-auto w-full max-w-6xl px-6 py-12 md:px-10">
          <div className="mx-auto max-w-2xl">
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-[#2563eb]">Community poll</p>
            <Poll pollId={pollId} />
          </div>
        </section>
      )}

      <HomeCategorySections
        posts={allPosts.filter((post) => !featuredSlugs.includes(post.slug.current))}
        categories={categoryData}
      />
    </main>
  );
}

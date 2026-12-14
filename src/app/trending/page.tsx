import type { Metadata } from "next";
import { StoryListPage } from "@/components/StoryListPage";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Most-read stories",
  description: "All-time stories ranked by recorded readership on The DevBlog.",
  alternates: { canonical: "/trending" },
};

export default async function TrendingPage() {
  const posts = await getPosts();
  const trendingPosts = [...posts]
    .filter((post) => (post.views ?? 0) > 0)
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 6);
  return (
    trendingPosts.length ? (
      <StoryListPage title="All-time most-read stories" posts={trendingPosts} />
    ) : (
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
        <h1 className="text-4xl font-bold tracking-[-0.055em] md:text-6xl">All-time most-read stories</h1>
        <p className="mt-6 text-lg leading-8 text-[#0f172a]/65">
          This list is ranked by all-time recorded article views. Rankings will appear once enough readership data is available.
        </p>
      </main>
    )
  );
}
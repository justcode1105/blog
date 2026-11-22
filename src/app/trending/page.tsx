import type { Metadata } from "next";
import { StoryListPage } from "@/components/StoryListPage";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Trending",
  description: "Discover the most-read stories on The DevBlog.",
};

export default async function TrendingPage() {
  const posts = await getPosts();
  const trendingPosts = [...posts.slice(1)]
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 4);
  return (
    <StoryListPage
      eyebrow="Top reads"
      title="Trending now"
      description="The stories readers are spending the most time with."
      posts={trendingPosts}
    />
  );
}
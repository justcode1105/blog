import type { Metadata } from "next";
import { StoryListPage } from "@/components/StoryListPage";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Latest Stories",
  description: "Read the latest stories published by The DevBlog.",
};

export default async function LatestPage() {
  const posts = await getPosts();
  const latestPosts = posts.slice(1, 5);
  return (
    <StoryListPage
      eyebrow="Fresh from the newsroom"
      title="Latest stories"
      description="The newest ideas, reports, and notes from The DevBlog."
      posts={latestPosts}
    />
  );
}
import type { Metadata } from "next";
import { StoryListPage } from "@/components/StoryListPage";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Latest Stories",
  description: "Read the latest stories published by The DevBlog.",
  alternates: { canonical: "/latest" },
};

export default async function LatestPage() {
  const posts = await getPosts();
  const latestPosts = posts.slice(0, 5);
  return (
    <StoryListPage
      title="Latest stories"
      posts={latestPosts}
    />
  );
}
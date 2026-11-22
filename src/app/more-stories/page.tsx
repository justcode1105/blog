import type { Metadata } from "next";
import { StoryListPage } from "@/components/StoryListPage";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "More Stories",
  description: "Browse more stories published by The DevBlog.",
};

export default async function MoreStoriesPage() {
  const posts = await getPosts();
  const morePosts = posts.slice(5);
  return (
    <StoryListPage
      eyebrow="Keep reading"
      title="More stories"
      description="A collection of more ideas and articles to explore."
      posts={morePosts}
    />
  );
}
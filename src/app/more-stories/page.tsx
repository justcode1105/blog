import type { Metadata } from "next";
import { StoryListPage } from "@/components/StoryListPage";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "More Stories",
  description: "Browse more stories published by The DevBlog.",
  alternates: { canonical: "/more-stories" },
};

export default async function MoreStoriesPage() {
  const posts = await getPosts();
  const morePosts = posts.slice(5);
  return (
    <StoryListPage
      title="More stories"
      posts={morePosts}
    />
  );
}
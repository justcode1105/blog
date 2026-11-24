import { EditorialStoryPage } from "@/components/EditorialStoryPage";
import type { Post } from "@/lib/posts";

type StoryListPageProps = {
  title: string;
  posts: Post[];
};

export function StoryListPage({ title, posts }: StoryListPageProps) {
  return (
    <EditorialStoryPage title={title} sectionLabel={title} posts={posts} />
  );
}
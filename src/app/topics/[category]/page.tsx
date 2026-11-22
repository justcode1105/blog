import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryListPage } from "@/components/StoryListPage";
import { getPosts } from "@/lib/posts";

export const instant = false;

function slugifyCategory(category: string) {
  return category
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const posts = await getPosts();
  const categoryName = posts
    .flatMap((post) => post.tags || [])
    .find((tag) => slugifyCategory(tag) === category);

  if (!categoryName) return {};
  return {
    title: `${categoryName} Articles`,
    description: `Read The DevBlog articles in the ${categoryName} category.`,
    alternates: { canonical: `/topics/${category}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const posts = await getPosts();
  const categoryName = posts
    .flatMap((post) => post.tags || [])
    .find((tag) => slugifyCategory(tag) === category);

  if (!categoryName) notFound();

  const categoryPosts = posts.filter((post) => post.tags?.includes(categoryName));
  if (!categoryPosts.length) notFound();

  return (
    <StoryListPage
      eyebrow="Article category"
      title={categoryName}
      description={`Stories and articles about ${categoryName.toLowerCase()} from The DevBlog.`}
      posts={categoryPosts}
    />
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditorialStoryPage } from "@/components/EditorialStoryPage";
import {
  getCategories,
  getPosts,
  slugifyCategory,
  getPostsForCategory,
} from "@/lib/posts";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const posts = await getPosts();
  const categorySlug = slugifyCategory(category);
  const categoryName = getCategories(posts)
    .find((item) => item.slug === categorySlug)?.name;

  if (!categoryName) return {};
  return {
    title: `${categoryName} Articles`,
    description: `Read The DevBlog articles in the ${categoryName} category.`,
    alternates: { canonical: `/topics/${categorySlug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const posts = await getPosts();
  const categorySlug = slugifyCategory(category);
  const categoryData = getCategories(posts)
    .find((item) => item.slug === categorySlug);

  if (!categoryData) notFound();
  const categoryName = categoryData.name;

  const categoryPosts = getPostsForCategory(posts, categoryData.slug);
  return (
    <EditorialStoryPage
      title={categoryName}
      sectionLabel={categoryName}
      posts={categoryPosts}
    />
  );
}

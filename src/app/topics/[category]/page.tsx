import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditorialStoryPage } from "@/components/EditorialStoryPage";
import {
  getCategories,
  getPosts,
  slugifyCategory,
  getPostsForCategory,
} from "@/lib/posts";

const POSTS_PER_PAGE = 12;

function parsePageNumber(value: string | string[] | undefined): number {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) ? page : 1;
}

export const instant = false;

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}): Promise<Metadata> {
  const [{ category }, { page: pageParam }] = await Promise.all([
    params,
    searchParams,
  ]);
  const posts = await getPosts();
  const categorySlug = slugifyCategory(category);
  const categoryData = getCategories(posts).find(
    (item) => item.slug === categorySlug,
  );

  if (!categoryData) return {};
  const totalPages = Math.max(
    1,
    Math.ceil(
      getPostsForCategory(posts, categoryData.slug).length / POSTS_PER_PAGE,
    ),
  );
  const page = Math.min(parsePageNumber(pageParam), totalPages);
  const canonical =
    page === 1
      ? `/topics/${categorySlug}`
      : `/topics/${categorySlug}?page=${page}`;
  return {
    title: `${categoryData.name} Articles`,
    description: `Read The DevBlog's ${categoryData.name} technology news, guides, and explainers.`,
    alternates: { canonical },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const [{ category }, { page: pageParam }] = await Promise.all([
    params,
    searchParams,
  ]);
  const posts = await getPosts();
  const categorySlug = slugifyCategory(category);
  const categoryData = getCategories(posts)
    .find((item) => item.slug === categorySlug);

  if (!categoryData) notFound();
  const categoryName = categoryData.name;

  const categoryPosts = getPostsForCategory(posts, categoryData.slug);
  const totalPages = Math.max(
    1,
    Math.ceil(categoryPosts.length / POSTS_PER_PAGE),
  );
  const page = Math.min(parsePageNumber(pageParam), totalPages);
  const pagePosts = categoryPosts.slice(
    (page - 1) * POSTS_PER_PAGE,
    page * POSTS_PER_PAGE,
  );

  return (
    <EditorialStoryPage
      title={categoryName}
      posts={pagePosts}
      pagination={{
        page,
        totalPages,
        href: (targetPage) =>
          targetPage === 1
            ? `/topics/${categoryData.slug}`
            : `/topics/${categoryData.slug}?page=${targetPage}`,
      }}
    />
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Topics",
  description: "Explore topics published by The DevBlog.",
};

function slugifyCategory(category: string) {
  return category
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default async function TopicsPage() {
  const posts = await getPosts();
  const categories = Array.from(
    new Map(
      posts
        .flatMap((post) => post.tags || [])
        .filter(Boolean)
        .map((category) => [slugifyCategory(category), category]),
    ).values(),
  )
    .filter(
      (category) =>
        posts.filter((post) => post.tags?.includes(category)).length > 1,
    )
    .sort((a, b) => a.localeCompare(b));

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <header className="border-b-2 border-[#0f172a] pb-7">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb]">
          Browse by category
        </p>
        <h1 className="text-4xl font-bold tracking-[-0.055em] md:text-6xl">
          Article categories
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#0f172a]/60">
          Explore stories organized by subject.
        </p>
      </header>
      {categories.length ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const count = posts.filter((post) => post.tags?.includes(category)).length;
            return (
              <li key={category}>
                <Link
                  href={`/topics/${slugifyCategory(category)}`}
                  className="group flex items-center justify-between rounded-2xl border border-[#0f172a]/10 bg-white px-5 py-6 transition hover:border-[#2563eb]"
                >
                  <span className="text-lg font-bold group-hover:text-[#2563eb]">{category}</span>
                  <span className="text-sm font-semibold text-[#0f172a]/45">
                    {count} {count === 1 ? "article" : "articles"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="py-12 text-[#0f172a]/60">Categories will appear when articles are published.</p>
      )}
    </main>
  );
}

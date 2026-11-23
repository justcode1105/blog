import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { urlFor } from "../../../../sanity/lib/image";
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
  if (categoryPosts.length <= 1) notFound();

  const categories = Array.from(
    new Map(
      posts
        .flatMap((post) => post.tags || [])
        .filter(Boolean)
        .map((tag) => [slugifyCategory(tag), tag]),
    ).values(),
  ).filter(
    (tag) =>
      posts.filter((post) => post.tags?.includes(tag)).length > 1,
  );

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <header className="text-center">
        <h1 className="text-4xl font-bold tracking-[-0.055em] md:text-6xl">{categoryName}</h1>
        <div className="mx-0 mt-8 border-t border-[#0f172a]/15 pt-6">
          <nav className="flex gap-3 overflow-x-auto pb-2" aria-label={`${categoryName} related categories`}>
            {categories.map((tag) => (
              <Link
                key={tag}
                href={`/topics/${slugifyCategory(tag)}`}
                className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  slugifyCategory(tag) === category
                    ? "border-[#2563eb] bg-[#2563eb] text-white"
                    : "border-[#0f172a]/20 bg-white hover:border-[#2563eb] hover:text-[#2563eb]"
                }`}
              >
                {tag}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {categoryPosts.map((post) => (
          <Link key={post._id || post.slug.current} href={`/blog/${post.slug.current}`} className="group">
            <article className="h-full border-b border-[#0f172a]/10 pb-5">
              <div className="mb-4 aspect-[16/10] overflow-hidden rounded-md bg-[#dbeafe]">
                {post.coverImage ? (
                  <img
                    src={urlFor(post.coverImage).width(800).height(500).fit("crop").url()}
                    alt=""
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="h-full w-full bg-[linear-gradient(135deg,#bfdbfe_0%,#93c5fd_100%)]" />
                )}
              </div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">{categoryName}</p>
              <h2 className="text-xl font-bold leading-tight tracking-[-0.035em] transition group-hover:text-[#2563eb] md:text-2xl">
                {post.title}
              </h2>
              {post.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#0f172a]/65">{post.excerpt}</p>}
              <span className="mt-4 block text-xs font-bold text-[#2563eb]">Read more <span aria-hidden="true">›</span></span>
            </article>
          </Link>
        ))}
      </div>
    </main>
  );
}

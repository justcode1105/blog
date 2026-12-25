import type { Metadata } from "next";
import Link from "next/link";
import { hasImageAsset, urlForAtMost } from "../../../sanity/lib/image";
import { getCategories, getPosts, getPostsForCategory } from "@/lib/posts";
import { ImageCredits } from "@/components/ImageCredits";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse The DevBlog's technology coverage by category.",
  alternates: { canonical: "/topics" },
};

export default async function TopicsPage() {
  const posts = await getPosts();
  const categories = getCategories(posts);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-20 pt-10 md:px-10 md:pt-14">
      <header className="border-b-2 border-[#0f172a] pb-8 md:pb-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <h1 className="text-5xl font-bold tracking-[-0.065em] md:text-7xl">
            Categories
          </h1>
        </div>
      </header>

      {categories.length ? (
        <>
          <nav className="border-b border-[#0f172a]/15 py-4" aria-label="Technology categories">
            <ul className="flex flex-wrap gap-x-6 gap-y-3">
              {categories.map((category) => (
                <li key={category.slug}>
                  <a
                    href={`#${category.slug}`}
                    className="text-sm font-semibold transition hover:text-[#2563eb]"
                  >
                    {category.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            {categories.map((category) => {
              const categoryPosts = getPostsForCategory(posts, category.slug);
              const [lead, ...otherPosts] = categoryPosts;

              return (
                <section
                  id={category.slug}
                  key={category.slug}
                  className="scroll-mt-24 border-b border-[#0f172a]/20 py-9 md:py-12"
                >
                  <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#0f172a]/15 pb-4">
                    <div className="max-w-2xl">
                      <h2 className="text-3xl font-bold tracking-[-0.05em] md:text-4xl">
                        {category.name}
                      </h2>
                    </div>
                    <Link
                      href={`/topics/${category.slug}`}
                      className="whitespace-nowrap text-sm font-bold text-[#2563eb] hover:text-[#1d4ed8]"
                    >
                      Browse topic <span aria-hidden="true">→</span>
                    </Link>
                  </div>

                  <div className="grid gap-7 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,.85fr)]">
                    <article>
                        <figure>
                          <Link href={`/blog/${lead.slug.current}`} className="group block aspect-[16/9] overflow-hidden bg-[#dbeafe]">
                          {hasImageAsset(lead.coverImage) ? (
                            <img
                              src={urlForAtMost(lead.coverImage, 1200, 675)}
                              alt=""
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                              loading="lazy"
                            />
                          ) : (
                            <div className="h-full w-full bg-[linear-gradient(135deg,#bfdbfe_0%,#93c5fd_100%)]" />
                          )}
                          </Link>
                          {hasImageAsset(lead.coverImage) && (
                            <ImageCredits
                              credit={lead.coverImage.credit}
                              licence={lead.coverImage.licence}
                              sourceUrl={lead.coverImage.sourceUrl}
                            />
                          )}
                        </figure>
                        <Link href={`/blog/${lead.slug.current}`} className="group">
                        <h3 className="max-w-3xl text-2xl font-bold leading-tight tracking-[-0.04em] transition group-hover:text-[#2563eb] md:text-3xl">
                          {lead.title}
                        </h3>
                        {lead.excerpt && (
                          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#0f172a]/65">
                            {lead.excerpt}
                          </p>
                        )}
                        </Link>
                    </article>

                    {otherPosts.length > 0 && (
                      <div className="border-t-2 border-[#0f172a] lg:border-l-2 lg:border-t-0 lg:pl-6">
                        <h3 className="border-b border-[#0f172a]/15 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#0f172a]/55">
                          More in {category.name}
                        </h3>
                        {otherPosts.map((post) => (
                          <Link
                            key={post._id || post.slug.current}
                            href={`/blog/${post.slug.current}`}
                            className="group block border-b border-[#0f172a]/15 py-4"
                          >
                            <article>
                              <h4 className="font-bold leading-5 transition group-hover:text-[#2563eb]">
                                {post.title}
                              </h4>
                              {post.excerpt && (
                                <p className="mt-2 line-clamp-2 text-sm leading-5 text-[#0f172a]/60">
                                  {post.excerpt}
                                </p>
                              )}
                            </article>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      ) : (
        <p className="py-12 text-[#0f172a]/60">
          Categories will appear when articles are published.
        </p>
      )}
    </main>
  );
}

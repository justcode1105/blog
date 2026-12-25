import Link from "next/link";
import { hasImageAsset, urlForAtMost } from "../../sanity/lib/image";
import { ImageCredits } from "./ImageCredits";
import type { Post } from "@/lib/posts";

type StoryPagination = {
  page: number;
  totalPages: number;
  href: (page: number) => string;
};

type EditorialStoryPageProps = {
  title: string;
  posts: Post[];
  pagination?: StoryPagination;
};

export function EditorialStoryPage({
  title,
  posts,
  pagination,
}: EditorialStoryPageProps) {
  const [lead, ...remainingPosts] = posts;
  const secondaryPosts = remainingPosts.slice(0, 3);
  const gridPosts = remainingPosts.slice(3);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-20 pt-10 md:px-10 md:pt-14">
      <header className="border-b border-[#0f172a]/15 pb-5">
        <h1 className="text-4xl font-bold tracking-[-0.055em] md:text-5xl">
          {title}
        </h1>
      </header>

      {lead ? (
        <>
          <section className="grid gap-6 border-b border-[#0f172a]/20 py-7 md:grid-cols-[minmax(220px,.65fr)_minmax(0,1.35fr)] md:gap-8">
            <Link href={`/blog/${lead.slug.current}`} className="group order-2 md:order-1">
              <article className="flex h-full flex-col justify-center">
                <h2 className="text-3xl font-bold leading-tight tracking-[-0.045em] transition group-hover:text-[#2563eb] md:text-4xl">
                  {lead.title}
                </h2>
                {lead.excerpt && (
                  <p className="mt-4 text-sm leading-6 text-[#0f172a]/65">
                    {lead.excerpt}
                  </p>
                )}
                <span className="mt-5 text-xs font-bold text-[#2563eb]">
                  Read story <span aria-hidden="true">→</span>
                </span>
              </article>
            </Link>

            <figure className="order-1 md:order-2">
              <Link href={`/blog/${lead.slug.current}`} className="group block">
                <div className="aspect-[16/9] overflow-hidden bg-[#dbeafe]">
                  {hasImageAsset(lead.coverImage) ? (
                    <img
                      src={urlForAtMost(lead.coverImage, 1400, 790)}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      loading="eager"
                      fetchPriority="high"
                    />
                  ) : (
                    <div className="h-full w-full bg-[linear-gradient(135deg,#bfdbfe_0%,#93c5fd_100%)]" />
                  )}
                </div>
              </Link>
              {hasImageAsset(lead.coverImage) && (
                <ImageCredits
                  credit={lead.coverImage.credit}
                  licence={lead.coverImage.licence}
                  sourceUrl={lead.coverImage.sourceUrl}
                />
              )}
            </figure>
          </section>

          {secondaryPosts.length > 0 && (
            <section className="grid gap-x-6 md:grid-cols-3">
              {secondaryPosts.map((post) => (
                <Link
                  key={post._id || post.slug.current}
                  href={`/blog/${post.slug.current}`}
                  className="group border-b border-[#0f172a]/15 py-5 md:border-r md:px-5 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
                >
                  <article>
                    <h2 className="text-lg font-bold leading-snug transition group-hover:text-[#2563eb]">
                      {post.title}
                    </h2>
                    {post.excerpt && (
                      <p className="mt-2 line-clamp-3 text-sm leading-5 text-[#0f172a]/60">
                        {post.excerpt}
                      </p>
                    )}
                  </article>
                </Link>
              ))}
            </section>
          )}

          {gridPosts.length > 0 && (
            <section className="mt-8 border-t-2 border-[#0f172a] pt-5">
              <h2 className="mb-5 text-xs font-bold uppercase tracking-[0.16em] text-[#0f172a]/55">
                More {title}
              </h2>
              <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                {gridPosts.map((post) => (
                  <article key={post._id || post.slug.current}>
                      <figure className="mb-3">
                        <Link href={`/blog/${post.slug.current}`} className="group block aspect-[4/3] overflow-hidden bg-[#dbeafe]">
                          {hasImageAsset(post.coverImage) ? (
                            <img
                              src={urlForAtMost(post.coverImage, 720, 540)}
                              alt=""
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                              loading="lazy"
                            />
                          ) : (
                            <div className="h-full w-full bg-[linear-gradient(135deg,#bfdbfe_0%,#93c5fd_100%)]" />
                          )}
                        </Link>
                        {hasImageAsset(post.coverImage) && (
                          <ImageCredits
                            credit={post.coverImage.credit}
                            licence={post.coverImage.licence}
                            sourceUrl={post.coverImage.sourceUrl}
                          />
                        )}
                      </figure>
                      <Link href={`/blog/${post.slug.current}`} className="group">
                      <h3 className="font-bold leading-snug transition group-hover:text-[#2563eb]">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="mt-2 line-clamp-3 text-sm leading-5 text-[#0f172a]/60">
                          {post.excerpt}
                        </p>
                      )}
                  </Link>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <p className="py-12 text-[#0f172a]/60">More stories are on the way.</p>
      )}

      {pagination && pagination.totalPages > 1 && (
        <nav
          aria-label="Category article pages"
          className="mt-10 flex items-center justify-between border-t border-[#0f172a]/15 pt-5"
        >
          {pagination.page > 1 ? (
            <Link
              href={pagination.href(pagination.page - 1)}
              rel="prev"
              className="text-sm font-bold text-[#2563eb] hover:underline"
            >
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span aria-current="page" className="text-sm text-[#0f172a]/60">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          {pagination.page < pagination.totalPages ? (
            <Link
              href={pagination.href(pagination.page + 1)}
              rel="next"
              className="text-sm font-bold text-[#2563eb] hover:underline"
            >
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </main>
  );
}

import Link from "next/link";
import { urlFor } from "../../sanity/lib/image";
import type { Post } from "@/lib/posts";

type EditorialStoryPageProps = {
  title: string;
  sectionLabel: string;
  posts: Post[];
};

export function EditorialStoryPage({
  title,
  sectionLabel,
  posts,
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
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">
                  {sectionLabel} / Top story
                </p>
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

            <Link href={`/blog/${lead.slug.current}`} className="group order-1 md:order-2">
              <div className="aspect-[16/9] overflow-hidden bg-[#dbeafe]">
                {lead.coverImage ? (
                  <img
                    src={urlFor(lead.coverImage).width(1400).height(790).fit("crop").url()}
                    alt=""
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="h-full w-full bg-[linear-gradient(135deg,#bfdbfe_0%,#93c5fd_100%)]" />
                )}
              </div>
            </Link>
          </section>

          {secondaryPosts.length > 0 && (
            <section className="grid gap-x-6 md:grid-cols-3">
              {secondaryPosts.map((post, index) => (
                <Link
                  key={post._id || post.slug.current}
                  href={`/blog/${post.slug.current}`}
                  className="group border-b border-[#0f172a]/15 py-5 md:border-r md:px-5 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
                >
                  <article>
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-[#2563eb]">
                      {sectionLabel} / {String(index + 2).padStart(2, "0")}
                    </p>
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
                  <Link
                    key={post._id || post.slug.current}
                    href={`/blog/${post.slug.current}`}
                    className="group"
                  >
                    <article>
                      <div className="mb-3 aspect-[4/3] overflow-hidden bg-[#dbeafe]">
                        {post.coverImage ? (
                          <img
                            src={urlFor(post.coverImage).width(720).height(540).fit("crop").url()}
                            alt=""
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="h-full w-full bg-[linear-gradient(135deg,#bfdbfe_0%,#93c5fd_100%)]" />
                        )}
                      </div>
                      <h3 className="font-bold leading-snug transition group-hover:text-[#2563eb]">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="mt-2 line-clamp-3 text-sm leading-5 text-[#0f172a]/60">
                          {post.excerpt}
                        </p>
                      )}
                    </article>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <p className="py-12 text-[#0f172a]/60">More stories are on the way.</p>
      )}
    </main>
  );
}

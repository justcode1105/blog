import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../sanity/lib/client";
import { urlFor } from "../../sanity/lib/image";
import { isSanityConfigured } from "../../sanity/env";
import { Poll } from "@/components/Poll";
import { NewsletterSignupSection } from "@/components/NewsletterSignupSection";

type Post = {
  title: string;
  slug: { current: string };
  excerpt?: string;
  publishedAt?: string;
  coverImage?: unknown;
  tags?: string[];
  views?: number;
};

async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheLife({ revalidate: 120, expire: 300 });
  cacheTag("sanity", "posts");

  if (!isSanityConfigured) return [];
  const posts = await client.fetch<Post[]>(
    `*[_type == "post"] | order(publishedAt desc)[0...20]{title,slug,excerpt,publishedAt,coverImage,tags,views}`,
  );
  return posts;
}

async function getLatestPollId(): Promise<string | null> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity", "polls");

  if (!isSanityConfigured) return null;
  const poll = await client.fetch<{ _id: string } | null>(
    `*[_type == "poll"] | order(_createdAt desc)[0]{_id}`,
  );
  return poll?._id ?? null;
}

export default async function Home() {
  const posts = await getPosts();
  const pollId = await getLatestPollId();
  const [leadPost, ...otherPosts] = posts;
  const trendingPosts = [...otherPosts]
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 6);
  const latestPosts = otherPosts.slice(0, 4);
  const slugifyCategory = (category: string) =>
    category
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  const categoryCounts = new Map<string, { name: string; count: number }>();
  for (const post of posts) {
    for (const category of post.tags || []) {
      const key = slugifyCategory(category);
      const existing = categoryCounts.get(key);
      categoryCounts.set(key, {
        name: category,
        count: (existing?.count || 0) + 1,
      });
    }
  }
  const categories = Array.from(categoryCounts.values())
    .filter(({ count }) => count > 1)
    .sort((a, b) => b.count - a.count)
    .map(({ name }) => name);
  const categorySections = categories.map((category) =>
    posts.filter((post) => post.tags?.includes(category)).slice(0, 4),
  );
  const recommendedSections = categories.map((category) =>
    posts.filter((post) => post.tags?.includes(category)).slice(0, 5),
  );

  const formatDate = (date?: string) =>
    date
      ? new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : "New story";

  const postImage = (post: Post, index: number, size: { width: number; height: number }) => (
    <div className="relative overflow-hidden bg-[#dbeafe]" style={{ aspectRatio: `${size.width} / ${size.height}` }}>
      {post.coverImage ? (
        <img
          src={urlFor(post.coverImage).width(size.width * 2).height(size.height * 2).fit("crop").url()}
          alt=""
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className={`h-full w-full ${index % 3 === 0 ? "bg-[#bfdbfe]" : index % 3 === 1 ? "bg-[#93c5fd]" : "bg-[#dbeafe]"}`} />
      )}
    </div>
  );

  return (
    <main>
      <div className="border-b border-[#0f172a]/10 bg-[#0f172a] text-white">
        <nav className="mx-auto flex w-full max-w-6xl items-center gap-6 overflow-x-auto px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] md:px-10" aria-label="News sections">
          <span className="text-[#93c5fd]">The DevBlog News</span>
          <Link href="/latest" className="whitespace-nowrap text-white/70 transition hover:text-white">Latest</Link>
          <Link href="/trending" className="whitespace-nowrap text-white/70 transition hover:text-white">Trending</Link>
          <Link href="/more-stories" className="whitespace-nowrap text-white/70 transition hover:text-white">More stories</Link>
        </nav>
      </div>

      <section className="mx-auto w-full max-w-6xl px-6 pb-10 pt-8 md:px-10 md:pt-12">
        <div className="mb-8 flex items-end justify-between border-b-2 border-[#0f172a] pb-4">
          <div>
            <h1 className="text-4xl font-bold tracking-[-0.06em] md:text-6xl">Today&apos;s news</h1>
          </div>
          <p className="hidden max-w-xs text-right text-sm leading-6 text-[#0f172a]/60 md:block">
            Useful ideas and thoughtful reporting for the way we work, build, and live.
          </p>
        </div>

        {leadPost ? (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,.7fr)]">
            <Link href={`/blog/${leadPost.slug.current}`} className="group">
              <article>
                {postImage(leadPost, 0, { width: 1200, height: 650 })}
                <div className="pt-5">
                  <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#2563eb]">
                    {leadPost.tags?.[0] || "Featured story"} <span className="px-1 text-[#0f172a]/30">•</span> {formatDate(leadPost.publishedAt)}
                  </p>
                  <h2 className="max-w-3xl text-4xl font-bold leading-[1.02] tracking-[-0.055em] md:text-6xl">{leadPost.title}</h2>
                  {leadPost.excerpt && <p className="mt-4 max-w-2xl text-lg leading-7 text-[#0f172a]/65">{leadPost.excerpt}</p>}
                </div>
              </article>
            </Link>

            <aside id="trending" className="border-t-2 border-[#0f172a] lg:border-l-2 lg:border-t-0 lg:pl-6">
              <div className="flex items-center justify-between border-b border-[#0f172a]/15 py-3">
                <h2 className="text-xl font-bold tracking-[-0.04em]">Trending now</h2>
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#2563eb]">Top reads</span>
              </div>
              <div>
                {trendingPosts.map((post, index) => (
                  <Link href={`/blog/${post.slug.current}`} key={post.slug.current} className="group block border-b border-[#0f172a]/15 py-5">
                    <article className="flex gap-4">
                      <span className="text-3xl font-bold leading-none text-[#2563eb]/40">{String(index + 1).padStart(2, "0")}</span>
                      <div>
                        <h3 className="font-bold leading-5 transition group-hover:text-[#2563eb]">{post.title}</h3>
                        <p className="mt-2 text-xs text-[#0f172a]/55">{post.tags?.[0] || "The DevBlog"} <span className="px-1">•</span> {formatDate(post.publishedAt)}</p>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            </aside>
          </div>
        ) : (
          <p className="py-16 text-center text-[#0f172a]/60">No stories have been published yet.</p>
        )}
      </section>

      <section id="latest" className="border-y border-[#0f172a]/10 bg-white/50 py-12">
        <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
          <div className="mb-7 flex items-end justify-between">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb]">Fresh from the newsroom</p>
              <h2 className="text-3xl font-bold tracking-[-0.05em] md:text-4xl">Latest stories</h2>
            </div>
            <span className="text-sm text-[#0f172a]/55">{posts.length} articles</span>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {latestPosts.map((post, index) => (
              <Link href={`/blog/${post.slug.current}`} key={post.slug.current} className="group">
                <article>
                  <div className="mb-4 aspect-[4/3] overflow-hidden">{postImage(post, index + 1, { width: 640, height: 480 })}</div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">{post.tags?.[0] || "Story"}</p>
                  <h3 className="text-xl font-bold leading-tight tracking-[-0.03em] transition group-hover:text-[#2563eb]">{post.title}</h3>
                  {post.excerpt && <p className="mt-2 text-sm leading-6 text-[#0f172a]/60">{post.excerpt}</p>}
                  <time className="mt-3 block text-xs text-[#0f172a]/50">{formatDate(post.publishedAt)}</time>
                </article>
              </Link>
            ))}
            {!latestPosts.length && <p className="py-8 text-[#0f172a]/60">More stories are on the way.</p>}
          </div>
        </div>
      </section>

      {pollId && (
        <section className="mx-auto w-full max-w-6xl px-6 py-12 md:px-10">
          <div className="mx-auto max-w-2xl">
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-[#2563eb]">Community poll</p>
            <Poll pollId={pollId} />
          </div>
        </section>
      )}

      <NewsletterSignupSection />

      <div className="mx-auto w-full max-w-6xl px-6 pb-16 pt-4 md:px-10">
        {categorySections.map((categoryPosts, categoryIndex) => {
          if (!categoryPosts.length) return null;
          const category = categories[categoryIndex];
          return (
            <section
              key={category}
              className="border-t-2 border-[#0f172a] pb-10 pt-7"
            >
              <div className="mb-6 flex items-baseline gap-3">
                <h2 className="text-3xl font-bold tracking-[-0.05em]">{category}</h2>
                <Link
                  href={`/topics/${slugifyCategory(category)}`}
                  className="text-xs font-bold text-[#2563eb]"
                >
                  See all <span aria-hidden="true">›</span>
                </Link>
              </div>

              {categoryIndex === 0 ? (
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,.95fr)]">
                  {categoryPosts[0] && (
                    <Link href={`/blog/${categoryPosts[0].slug.current}`} className="group">
                      <article>
                        {postImage(categoryPosts[0], 0, { width: 800, height: 520 })}
                        <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">{category}</p>
                        <h3 className="mt-2 text-2xl font-bold leading-tight tracking-[-0.035em] transition group-hover:text-[#2563eb]">
                          {categoryPosts[0].title}
                        </h3>
                        {categoryPosts[0].excerpt && (
                          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#0f172a]/65">{categoryPosts[0].excerpt}</p>
                        )}
                      </article>
                    </Link>
                  )}
                  <div>
                    {categoryPosts.slice(1).map((post) => (
                      <Link
                        href={`/blog/${post.slug.current}`}
                        key={post.slug.current}
                        className="group grid grid-cols-[minmax(0,1fr)_150px] gap-4 border-b border-[#0f172a]/10 py-4 first:pt-0"
                      >
                        <div>
                          <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-[#2563eb]">{category}</p>
                          <h3 className="font-bold leading-5 transition group-hover:text-[#2563eb]">{post.title}</h3>
                          <time className="mt-2 block text-xs text-[#0f172a]/50">{formatDate(post.publishedAt)}</time>
                        </div>
                        {postImage(post, 1, { width: 300, height: 180 })}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {categoryPosts.slice(0, 3).map((post, index) => (
                    <Link href={`/blog/${post.slug.current}`} key={post.slug.current} className="group">
                      <article>
                        {postImage(post, index + categoryIndex, { width: 640, height: 390 })}
                        <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">{category}</p>
                        <h3 className="mt-2 text-xl font-bold leading-tight tracking-[-0.035em] transition group-hover:text-[#2563eb]">
                          {post.title}
                        </h3>
                        {post.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#0f172a]/65">{post.excerpt}</p>}
                        <span className="mt-4 block text-xs font-bold text-[#2563eb]">Read more <span aria-hidden="true">›</span></span>
                      </article>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          );
        })}

        {recommendedSections.some((section) => section.length) && (
          <section className="border-t-2 border-[#0f172a] pt-7">
            <h2 className="mb-6 text-3xl font-bold tracking-[-0.05em]">Recommended reads</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {recommendedSections.map((section, index) => {
                const category = categories[index];
                if (!category || !section.length) return null;
                const [lead, ...rest] = section;
                return (
                  <div key={category} className="border border-[#0f172a]/10 bg-white p-4">
                    <h3 className="mb-4 text-xl font-bold">{category}</h3>
                    {lead && (
                      <Link href={`/blog/${lead.slug.current}`} className="group mb-4 block">
                        {postImage(lead, index, { width: 560, height: 300 })}
                      </Link>
                    )}
                    <ul className="space-y-3">
                      {rest.map((post) => (
                        <li key={post.slug.current}>
                          <Link href={`/blog/${post.slug.current}`} className="group flex items-start gap-2 text-sm font-bold leading-5">
                            <span className="mt-2 h-0 w-0 border-y-4 border-l-[6px] border-y-transparent border-l-[#2563eb]" />
                            <span className="transition group-hover:text-[#2563eb]">{post.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

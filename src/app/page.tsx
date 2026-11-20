import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../sanity/lib/client";
import { urlFor } from "../../sanity/lib/image";
import { isSanityConfigured } from "../../sanity/env";
import { Poll } from "@/components/Poll";

type Post = {
  title: string;
  slug: { current: string };
  excerpt?: string;
  publishedAt?: string;
  coverImage?: unknown;
  tags?: string[];
  views?: number;
};

const demoPosts: Post[] = [
  {
    title: "Make room for better ideas",
    slug: { current: "make-room-for-better-ideas" },
    excerpt: "A small field guide to noticing more and creating with intention.",
    publishedAt: "2026-11-18",
    tags: ["Ideas", "Creativity"],
  },
  {
    title: "The quiet advantage of consistency",
    slug: { current: "quiet-advantage-of-consistency" },
    excerpt: "Why sustainable creative routines beat dramatic bursts of energy.",
    publishedAt: "2026-11-10",
    tags: ["Work", "Habits"],
  },
  {
    title: "What thoughtful technology looks like in practice",
    slug: { current: "thoughtful-technology-in-practice" },
    excerpt: "The small decisions that make digital tools feel more human.",
    publishedAt: "2026-11-06",
    tags: ["Technology"],
  },
  {
    title: "A better way to begin difficult work",
    slug: { current: "better-way-to-begin-difficult-work" },
    excerpt: "Start with a useful question, not a perfect plan.",
    publishedAt: "2026-11-02",
    tags: ["Work", "Ideas"],
  },
  {
    title: "Notes from a slower internet",
    slug: { current: "notes-from-a-slower-internet" },
    excerpt: "How a little less urgency can create room for better thinking.",
    publishedAt: "2026-10-28",
    tags: ["Culture"],
  },
];

async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheLife({ revalidate: 120, expire: 300 });
  cacheTag("sanity", "posts");

  if (!isSanityConfigured) return demoPosts;
  return client.fetch(
    `*[_type == "post"] | order(publishedAt desc)[0...12]{title,slug,excerpt,publishedAt,coverImage,tags,views}`,
  );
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
    .slice(0, 4);
  const latestPosts = otherPosts.slice(0, 4);
  const morePosts = otherPosts.slice(4);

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
          <a href="#latest" className="whitespace-nowrap text-white/70 transition hover:text-white">Latest</a>
          <a href="#trending" className="whitespace-nowrap text-white/70 transition hover:text-white">Trending</a>
          <a href="#more-stories" className="whitespace-nowrap text-white/70 transition hover:text-white">More stories</a>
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
          <div className="grid gap-0 border-t-2 border-[#0f172a]">
            {latestPosts.map((post, index) => (
              <Link href={`/blog/${post.slug.current}`} key={post.slug.current} className="group border-b border-[#0f172a]/15 py-5">
                <article className="grid gap-5 md:grid-cols-[120px_1fr_auto] md:items-center">
                  <div className="hidden aspect-[4/3] overflow-hidden md:block">{postImage(post, index + 1, { width: 320, height: 240 })}</div>
                  <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">{post.tags?.[0] || "Story"}</p>
                    <h3 className="text-xl font-bold leading-tight tracking-[-0.03em] transition group-hover:text-[#2563eb] md:text-2xl">{post.title}</h3>
                    {post.excerpt && <p className="mt-2 max-w-2xl text-sm leading-6 text-[#0f172a]/60">{post.excerpt}</p>}
                  </div>
                  <time className="text-xs text-[#0f172a]/50 md:text-right">{formatDate(post.publishedAt)}</time>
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

      <section id="more-stories" className="mx-auto w-full max-w-6xl px-6 pb-16 pt-4 md:px-10">
        <div className="mb-7 border-b-2 border-[#0f172a] pb-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb]">Keep reading</p>
          <h2 className="text-3xl font-bold tracking-[-0.05em] md:text-4xl">More stories</h2>
        </div>
        <div className="grid gap-x-6 gap-y-10 md:grid-cols-3">
          {morePosts.map((post, index) => (
            <Link href={`/blog/${post.slug.current}`} key={post.slug.current} className="group">
              <article>
                <div className="mb-4 overflow-hidden">{postImage(post, index + 5, { width: 640, height: 400 })}</div>
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">{post.tags?.[0] || "Story"}</p>
                <h3 className="text-xl font-bold leading-tight tracking-[-0.035em] transition group-hover:text-[#2563eb]">{post.title}</h3>
                {post.excerpt && <p className="mt-2 text-sm leading-6 text-[#0f172a]/60">{post.excerpt}</p>}
              </article>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

import Link from "next/link";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { Suspense } from "react";
import { client } from "../../sanity/lib/client";
import { isSanityConfigured } from "../../sanity/env";
import { hasImageAsset, urlForAtMost } from "../../sanity/lib/image";
import { getPostCategory } from "@/lib/categories";
import { HomeCategorySections } from "@/components/HomeCategorySections";
import { Poll } from "@/components/Poll";
import {
  getCategories,
  getPosts,
  type Post,
} from "@/lib/posts";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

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
  const allPosts = await getPosts();
  const posts = allPosts.slice(0, 20);
  const pollId = await getLatestPollId();
  const [leadPost, ...otherPosts] = posts;
  const trendingPosts = [...allPosts]
    .filter((post) => (post.views ?? 0) > 0)
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 6);
  const latestPosts = otherPosts.slice(0, 4);
  const categoryData = getCategories(allPosts);

  const formatDate = (date?: string) =>
    date
      ? new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : "Date unavailable";

  const postImage = (post: Post, index: number, size: { width: number; height: number }) => (
    <div className="relative overflow-hidden bg-[#dbeafe]" style={{ aspectRatio: `${size.width} / ${size.height}` }}>
      {hasImageAsset(post.coverImage) ? (
        <img
          src={urlForAtMost(post.coverImage, size.width, size.height)}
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
                    {getPostCategory(leadPost).name} <span className="px-1 text-[#0f172a]/30">•</span> {formatDate(leadPost.publishedAt)}
                  </p>
                  <h2 className="max-w-3xl text-4xl font-bold leading-[1.02] tracking-[-0.055em] md:text-6xl">{leadPost.title}</h2>
                  {leadPost.excerpt && <p className="mt-4 max-w-2xl text-lg leading-7 text-[#0f172a]/65">{leadPost.excerpt}</p>}
                </div>
              </article>
            </Link>

            <aside id="trending" className="border-t-2 border-[#0f172a] lg:border-l-2 lg:border-t-0 lg:pl-6">
              <div className="flex items-center justify-between border-b border-[#0f172a]/15 py-3">
                <h2 className="text-xl font-bold tracking-[-0.04em]">Trending now</h2>
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#2563eb]">Most read</span>
              </div>
              <div>
                {trendingPosts.map((post, index) => (
                  <Link href={`/blog/${post.slug.current}`} key={post.slug.current} className="group block border-b border-[#0f172a]/15 py-5">
                    <article className="flex gap-4">
                      <span className="text-3xl font-bold leading-none text-[#2563eb]/40">{String(index + 1).padStart(2, "0")}</span>
                      <div>
                        <h3 className="font-bold leading-5 transition group-hover:text-[#2563eb]">{post.title}</h3>
                        <p className="mt-2 text-xs text-[#0f172a]/55">{getPostCategory(post).name} <span className="px-1">•</span> {formatDate(post.publishedAt)}</p>
                      </div>
                    </article>
                  </Link>
                ))}
                {!trendingPosts.length && (
                  <p className="py-5 text-sm leading-6 text-[#0f172a]/60">
                    Most-read rankings will appear once enough readership data is available.
                  </p>
                )}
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
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {latestPosts.map((post, index) => (
              <Link href={`/blog/${post.slug.current}`} key={post.slug.current} className="group">
                <article>
                  <div className="mb-4 aspect-[4/3] overflow-hidden">{postImage(post, index + 1, { width: 640, height: 480 })}</div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">{getPostCategory(post).name}</p>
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

      <Suspense fallback={null}>
        <HomeCategorySections posts={allPosts} categories={categoryData} />
      </Suspense>
    </main>
  );
}

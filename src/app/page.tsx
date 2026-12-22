import Link from "next/link";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../sanity/lib/client";
import { isSanityConfigured } from "../../sanity/env";
import { hasImageAsset, urlForAtMost } from "../../sanity/lib/image";
import { getPostCategory } from "@/lib/categories";
import { HomeCategorySections } from "@/components/HomeCategorySections";
import { ImageCredits } from "@/components/ImageCredits";
import { Poll } from "@/components/Poll";
import {
  getCategories,
  getPosts,
  type Post,
} from "@/lib/posts";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/feed.xml" },
  },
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
  const pollId = await getLatestPollId();
  const [leadPost, ...otherPosts] = allPosts;
  const latestPosts = otherPosts.slice(0, 8);
  const featuredSlugs = [leadPost, ...latestPosts]
    .filter((post): post is Post => Boolean(post))
    .map((post) => post.slug.current);
  const categoryData = getCategories(allPosts);

  const formatDate = (date?: string) =>
    date
      ? new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : "Date unavailable";

  const postImage = (post: Post, index: number, size: { width: number; height: number }) => (
    <figure>
      <Link href={`/blog/${post.slug.current}`} className="group block">
        <div className="relative overflow-hidden bg-[#dbeafe]" style={{ aspectRatio: `${size.width} / ${size.height}` }}>
          {hasImageAsset(post.coverImage) ? (
            <img
              src={urlForAtMost(post.coverImage, size.width, size.height)}
              alt={post.coverImage.alt || post.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className={`h-full w-full ${index % 3 === 0 ? "bg-[#bfdbfe]" : index % 3 === 1 ? "bg-[#93c5fd]" : "bg-[#dbeafe]"}`} aria-hidden="true" />
          )}
        </div>
      </Link>
      {hasImageAsset(post.coverImage) && (
        <ImageCredits
          credit={post.coverImage.credit}
          licence={post.coverImage.licence}
          sourceUrl={post.coverImage.sourceUrl}
        />
      )}
    </figure>
  );

  return (
    <main>
      <section className="mx-auto w-full max-w-6xl px-6 pb-10 pt-8 md:px-10 md:pt-12">
        <div className="mb-8 flex flex-col gap-3 border-b-2 border-[#0f172a] pb-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-[-0.06em] md:text-6xl">Today&apos;s news</h1>
          </div>
          <div className="max-w-md text-sm leading-6 text-[#0f172a]/60 md:text-right">
          </div>
        </div>

        {leadPost ? (
          <div>
            <article>
              {postImage(leadPost, 0, { width: 1200, height: 650 })}
              <Link href={`/blog/${leadPost.slug.current}`} className="group block pt-5">
                  <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#2563eb]">
                    {getPostCategory(leadPost).name} <span className="px-1 text-[#0f172a]/30">•</span> {formatDate(leadPost.publishedAt)}
                  </p>
                  <h2 className="max-w-3xl text-4xl font-bold leading-[1.02] tracking-[-0.055em] md:text-6xl">{leadPost.title}</h2>
                  {leadPost.excerpt && <p className="mt-4 max-w-2xl text-lg leading-7 text-[#0f172a]/65">{leadPost.excerpt}</p>}
              </Link>
            </article>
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
              <article key={post.slug.current}>
                  <div className="mb-4">{postImage(post, index + 1, { width: 640, height: 480 })}</div>
                  <Link href={`/blog/${post.slug.current}`} className="group">
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">{getPostCategory(post).name}</p>
                  <h3 className="text-xl font-bold leading-tight tracking-[-0.03em] transition group-hover:text-[#2563eb]">{post.title}</h3>
                  {post.excerpt && <p className="mt-2 text-sm leading-6 text-[#0f172a]/60">{post.excerpt}</p>}
                  <time dateTime={post.publishedAt} className="mt-3 block text-xs text-[#0f172a]/50">{formatDate(post.publishedAt)}</time>
                  </Link>
              </article>
            ))}
            {!latestPosts.length && <p className="py-8 text-[#0f172a]/60">More stories are on the way.</p>}
          </div>
          {allPosts.length > 9 && (
            <Link href="/latest" className="mt-8 inline-flex text-sm font-bold text-[#2563eb] hover:underline">
              Browse all latest stories <span className="ml-1" aria-hidden="true">→</span>
            </Link>
          )}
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

      <HomeCategorySections
        posts={allPosts.filter((post) => !featuredSlugs.includes(post.slug.current))}
        categories={categoryData}
      />
    </main>
  );
}

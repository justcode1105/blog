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
};

const demoPosts: Post[] = [
  {
    title: "Make room for better ideas",
    slug: { current: "make-room-for-better-ideas" },
    excerpt: "A small field guide to noticing more and creating with intention.",
    publishedAt: "2026-11-18",
  },
  {
    title: "The quiet advantage of consistency",
    slug: { current: "quiet-advantage-of-consistency" },
    excerpt: "Why sustainable creative routines beat dramatic bursts of energy.",
    publishedAt: "2026-11-10",
  },
];

async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity", "posts");

  if (!isSanityConfigured) return demoPosts;
  return client.fetch(
    `*[_type == "post"] | order(publishedAt desc)[0...12]{title,slug,excerpt,publishedAt,coverImage}`,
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

  return (
    <>
      <main>
        <section className="mx-auto grid w-full max-w-6xl gap-10 px-6 pb-14 pt-10 md:grid-cols-[1.35fr_.65fr] md:px-10 md:pt-16">
          <div>
            <p className="mb-5 text-sm font-bold uppercase tracking-[0.22em] text-[#2563eb]">Independent journal</p>
            <h1 className="max-w-3xl text-6xl font-bold leading-[0.92] tracking-[-0.065em] md:text-8xl">
              Stories worth<br />keeping.
            </h1>
          </div>
          <p className="max-w-sm self-end border-l border-[#0f172a]/20 pl-6 text-lg leading-8 text-[#0f172a]/70 md:mb-2">
            Essays on creativity, craft, technology, and the beautifully ordinary.
          </p>
        </section>

        <section id="stories" className="border-t border-[#0f172a]/10 py-12">
          <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
            {pollId && (
              <div className="mx-auto mb-12 max-w-2xl">
                <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-[#2563eb]">
                  Community poll
                </p>
                <Poll pollId={pollId} />
              </div>
            )}
            <div className="mb-8 flex items-end justify-between">
              <h2 className="text-3xl font-bold tracking-[-0.04em]">Latest stories</h2>
              <span className="text-sm text-[#0f172a]/55">{posts.length} articles</span>
            </div>
            <div className="grid gap-8 md:grid-cols-2">
              {posts.map((post, index) => (
                <Link
                  href={`/blog/${post.slug.current}`}
                  key={post.slug.current}
                  className="group"
                >
                  <article>
                    <div className="mb-5 aspect-[16/10] overflow-hidden rounded-[1.5rem] bg-[#dbeafe]">
                      {post.coverImage ? (
                        <img
                          src={urlFor(post.coverImage).width(1200).height(750).fit("crop").url()}
                          alt=""
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className={`h-full w-full ${index % 2 ? "bg-[#93c5fd]" : "bg-[#bfdbfe]"}`} />
                      )}
                    </div>
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#2563eb]">
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
                        : "New story"}
                    </p>
                    <h3 className="max-w-xl text-3xl font-bold leading-tight tracking-[-0.045em]">{post.title}</h3>
                    {post.excerpt && <p className="mt-3 max-w-xl leading-7 text-[#0f172a]/65">{post.excerpt}</p>}
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

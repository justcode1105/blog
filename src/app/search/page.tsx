import Link from "next/link";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../../sanity/lib/client";
import { hasImageAsset, urlForAtMost } from "../../../sanity/lib/image";
import { isSanityConfigured } from "../../../sanity/env";
import { slugifyCategory } from "@/lib/posts";
import { getPostCategory } from "@/lib/categories";
import { ImageCredits } from "@/components/ImageCredits";
import type { ImageRights } from "@/lib/image-rights";

export const instant = false;

export const metadata: Metadata = {
  title: "Search",
  description: "Search The DevBlog's technology news, developer guides, and explainers.",
  alternates: { canonical: "/search" },
};

type Post = {
  _id?: string;
  title: string;
  slug: { current: string };
  excerpt?: string;
  isPremium?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
  publishedAt?: string;
  _updatedAt?: string;
  coverImage?: import("@sanity/image-url").SanityImageSource & ImageRights;
  category?: string;
  tags?: string[];
  body?: unknown[];
  author?: {
    name?: string;
    bio?: string;
  };
};

async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheLife({ revalidate: 120, expire: 300 });
  cacheTag("sanity", "posts");

  if (!isSanityConfigured) return [];
  return client.fetch<Post[]>(
    `*[_type == "post"] | order(coalesce(publishedAt, _createdAt) desc){_id,_updatedAt,title,slug,excerpt,isPremium,seoTitle,seoDescription,keywords,"publishedAt":coalesce(publishedAt,_createdAt),coverImage{...,asset->{_id,metadata{dimensions}}},category,tags,"body":select(isPremium == true => [], body),author->{name,bio}}`,
  );
}

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function collectText(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(collectText);
  if (value && typeof value === "object") {
    return Object.values(value).flatMap(collectText);
  }
  return [];
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = (rawQuery || "").trim();
  const posts = await getPosts();
  const normalizedQuery = normalizeText(query);
  const searchTerms = normalizedQuery.split(/\s+/).filter(Boolean);
  const results = normalizedQuery
    ? posts.filter((post) => {
        const searchableText = normalizeText(
          [
            post.title,
            post.excerpt,
            post.seoTitle,
            post.seoDescription,
            ...(post.keywords || []),
            ...(post.tags || []),
            ...(post.tags || []).map(slugifyCategory),
            post.author?.name,
            post.author?.bio,
            ...collectText(post.body),
          ]
            .filter(Boolean)
            .join(" "),
        );
        return searchTerms.every((term) => searchableText.includes(term));
      })
    : [];

  const formatDate = (date?: string) =>
    date
      ? new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : "Date unavailable";

  return (
    <main className="mx-auto w-full max-w-4xl px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <div className="border-b-2 border-[#0f172a] pb-6">
        <h1 className="text-4xl font-bold tracking-[-0.055em] md:text-6xl">Search</h1>
        <form action="/search" method="get" role="search" className="relative mt-7">
          <label htmlFor="search-results-query" className="sr-only">Search articles</label>
          <input
            id="search-results-query"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Search all article text"
            className="h-14 w-full rounded-full border border-[#0f172a]/15 bg-white px-6 pr-14 text-base outline-none focus:border-[#2563eb]"
          />
          <button
            type="submit"
            className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#2563eb] text-white"
            aria-label="Submit article search"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m21 21-4.35-4.35m1.35-5.15a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
            </svg>
          </button>
        </form>
      </div>

      {query ? (
        <div className="pt-8">
          <p className="mb-6 text-sm text-[#0f172a]/60">
            {results.length} {results.length === 1 ? "result" : "results"} for <strong className="text-[#0f172a]">&ldquo;{query}&rdquo;</strong>
          </p>
          {results.length ? (
            <div className="grid gap-0 border-t border-[#0f172a]/15">
              {results.map((post) => (
                <div
                  key={post._id || post.slug.current}
                  className="grid gap-5 border-b border-[#0f172a]/15 py-6 sm:grid-cols-[160px_1fr]"
                >
                  <figure>
                    <Link href={`/blog/${post.slug.current}`} className="group block aspect-[16/10] overflow-hidden rounded-xl bg-[#dbeafe]">
                    {hasImageAsset(post.coverImage) ? (
                      <img
                        src={urlForAtMost(post.coverImage, 640, 400)}
                        alt=""
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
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
                  <article>
                    <Link href={`/blog/${post.slug.current}`} className="group">
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">
                      {getPostCategory(post).name}
                    </p>
                    <h2 className="text-2xl font-bold leading-tight tracking-[-0.035em] transition group-hover:text-[#2563eb]">
                      {post.title}
                    </h2>
                    {post.excerpt && <p className="mt-2 text-sm leading-6 text-[#0f172a]/60">{post.excerpt}</p>}
                    <time className="mt-3 block text-xs text-[#0f172a]/50">{formatDate(post.publishedAt)}</time>
                    </Link>
                  </article>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-[#0f172a]/10 bg-white px-6 py-10 text-center text-[#0f172a]/60">
              No articles matched your search. Try another title or topic.
            </p>
          )}
        </div>
      ) : (
        <p className="pt-8 text-[#0f172a]/60">Enter a word or topic to find articles.</p>
      )}
    </main>
  );
}

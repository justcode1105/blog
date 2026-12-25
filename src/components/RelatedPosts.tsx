import Link from "next/link";
import type { SanityImageSource } from "@sanity/image-url";
import { hasImageAsset, urlForAtMost } from "../../sanity/lib/image";
import { ImageCredits } from "./ImageCredits";
import type { ImageRights } from "@/lib/image-rights";

export type RelatedPost = {
  _id: string;
  title: string;
  slug: { current: string };
  excerpt?: string;
  publishedAt?: string;
  coverImage?: SanityImageSource & ImageRights;
  tags?: string[];
};

export function RelatedPosts({
  posts,
  variant = "sidebar",
}: {
  posts: RelatedPost[];
  variant?: "sidebar" | "bottom";
}) {
  if (!posts.length) return null;

  if (variant === "sidebar") {
    return (
      <aside className="lg:border-l lg:border-[#0f172a]/10 lg:pl-7">
        <div className="lg:sticky lg:top-24">
          <h2 className="mb-5 border-b-2 border-[#0f172a] pb-3 text-xl font-bold tracking-[-0.035em]">
            Your next read
          </h2>
          <div className="grid gap-5">
            {posts.slice(0, 5).map((post) => (
              <article key={post._id}>
                <figure>
                  <Link href={`/blog/${post.slug.current}`} className="group mb-3 block aspect-[16/9] overflow-hidden rounded-xl bg-[#dbeafe]">
                    {hasImageAsset(post.coverImage) ? (
                      <img
                        src={urlForAtMost(post.coverImage, 560, 315)}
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
                <Link href={`/blog/${post.slug.current}`} className="group">
                  <h3 className="text-base font-bold leading-5 transition group-hover:text-[#2563eb]">{post.title}</h3>
                  {post.excerpt && (
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#0f172a]/65">{post.excerpt}</p>
                  )}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </aside>
    );
  }

  return (
    <section className="mt-16 border-t-2 border-[#0f172a] pt-7" aria-labelledby="related-stories-heading">
      <h2 id="related-stories-heading" className="mb-6 text-2xl font-bold tracking-[-0.04em]">
        More stories related to this article
      </h2>
      <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <article key={post._id}>
            <figure>
              <Link href={`/blog/${post.slug.current}`} className="group mb-3 block aspect-[16/9] overflow-hidden rounded-xl bg-[#dbeafe]">
                {hasImageAsset(post.coverImage) ? (
                  <img
                    src={urlForAtMost(post.coverImage, 560, 315)}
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
            <Link href={`/blog/${post.slug.current}`} className="group">
              <h3 className="text-base font-bold leading-5 transition group-hover:text-[#2563eb]">{post.title}</h3>
              {post.excerpt && (
                <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#0f172a]/65">{post.excerpt}</p>
              )}
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

import Link from "next/link";
import { urlFor } from "../../sanity/lib/image";

export type RelatedPost = {
  _id: string;
  title: string;
  slug: { current: string };
  excerpt?: string;
  publishedAt?: string;
  coverImage?: unknown;
};

export function RelatedPosts({ posts }: { posts: RelatedPost[] }) {
  if (!posts.length) return null;

  return (
    <section className="mx-auto mt-16 max-w-5xl border-t border-[#17211b]/10 pt-10">
      <h2 className="mb-7 text-3xl font-bold tracking-[-0.04em]">Related stories</h2>
      <div className="grid gap-7 md:grid-cols-3">
        {posts.map((post) => (
          <Link key={post._id} href={`/blog/${post.slug.current}`} className="group">
            <div className="mb-4 aspect-[16/10] overflow-hidden rounded-[1.25rem] bg-[#dce3cf]">
              {post.coverImage ? (
                <img
                  src={urlFor(post.coverImage).width(900).height(560).fit("crop").url()}
                  alt=""
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                />
              ) : (
                <div className="h-full w-full bg-[linear-gradient(135deg,#c9dc91_0%,#9cbec1_100%)]" />
              )}
            </div>
            <h3 className="text-xl font-bold leading-tight">{post.title}</h3>
            {post.excerpt && (
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#17211b]/65">{post.excerpt}</p>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}

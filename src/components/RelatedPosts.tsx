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
    <aside className="lg:border-l lg:border-[#0f172a]/10 lg:pl-7">
      <div className="lg:sticky lg:top-24">
        <h2 className="mb-5 border-b-2 border-[#0f172a] pb-3 text-xl font-bold tracking-[-0.035em]">
          Your next read
        </h2>
        <div className="grid gap-5">
        {posts.map((post) => (
          <Link key={post._id} href={`/blog/${post.slug.current}`} className="group">
            <div className="mb-3 aspect-[16/9] overflow-hidden rounded-xl bg-[#dbeafe]">
              {post.coverImage ? (
                <img
                  src={urlFor(post.coverImage).width(560).height(315).fit("crop").url()}
                  alt=""
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                />
              ) : (
                <div className="h-full w-full bg-[linear-gradient(135deg,#bfdbfe_0%,#93c5fd_100%)]" />
              )}
            </div>
            <h3 className="text-base font-bold leading-5 transition group-hover:text-[#2563eb]">{post.title}</h3>
            {post.excerpt && (
              <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#0f172a]/65">{post.excerpt}</p>
            )}
          </Link>
        ))}
        </div>
      </div>
    </aside>
  );
}

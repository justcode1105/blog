import Link from "next/link";
import { urlFor } from "../../sanity/lib/image";
import type { Post } from "@/lib/posts";

type StoryListPageProps = {
  eyebrow: string;
  title: string;
  description: string;
  posts: Post[];
};

export function StoryListPage({ eyebrow, title, description, posts }: StoryListPageProps) {
  const formatDate = (date?: string) =>
    date
      ? new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : "New story";

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <header className="border-b-2 border-[#0f172a] pb-7">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb]">{eyebrow}</p>
        <h1 className="text-4xl font-bold tracking-[-0.055em] md:text-6xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#0f172a]/60">{description}</p>
      </header>

      {posts.length ? (
        <div className="grid gap-0 border-b border-[#0f172a]/15">
          {posts.map((post) => (
            <Link
              href={`/blog/${post.slug.current}`}
              key={post._id || post.slug.current}
              className="group grid gap-5 border-t border-[#0f172a]/15 py-7 sm:grid-cols-[180px_1fr]"
            >
              <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[#dbeafe]">
                {post.coverImage ? (
                  <img
                    src={urlFor(post.coverImage).width(720).height(450).fit("crop").url()}
                    alt=""
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="h-full w-full bg-[linear-gradient(135deg,#bfdbfe_0%,#93c5fd_100%)]" />
                )}
              </div>
              <article>
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">
                  {post.tags?.[0] || "Story"}
                </p>
                <h2 className="text-2xl font-bold leading-tight tracking-[-0.035em] transition group-hover:text-[#2563eb] md:text-3xl">
                  {post.title}
                </h2>
                {post.excerpt && <p className="mt-3 max-w-2xl text-sm leading-6 text-[#0f172a]/60">{post.excerpt}</p>}
                <time className="mt-3 block text-xs text-[#0f172a]/50">{formatDate(post.publishedAt)}</time>
              </article>
            </Link>
          ))}
        </div>
      ) : (
        <p className="py-12 text-[#0f172a]/60">More stories are on the way.</p>
      )}
    </main>
  );
}
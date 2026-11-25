import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../../../sanity/lib/client";
import { isSanityConfigured } from "../../../../sanity/env";
import { DEV_BLOG_AUTHOR } from "@/lib/editorial";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: DEV_BLOG_AUTHOR.name,
  description: "Meet Methembe Nyoni, founder and editor of The DevBlog.",
  alternates: { canonical: DEV_BLOG_AUTHOR.slug },
};

async function getAuthorId(): Promise<string | null> {
  "use cache";
  cacheLife({ revalidate: 120, expire: 300 });
  cacheTag("sanity", "authors");

  if (!isSanityConfigured) return null;
  const author = await client.fetch<{ _id: string } | null>(
    `*[_type == "author" && (name == $name || name == "methembedev")][0]{_id}`,
    { name: DEV_BLOG_AUTHOR.name },
  );
  return author?._id ?? null;
}

export default async function AuthorPage() {
  const authorId = await getAuthorId();
  const allPosts = await getPosts();
  const authorPosts = allPosts
    .filter((post) =>
      authorId
        ? post.author?._id === authorId || !post.author
        : !post.author?.name ||
          post.author.name === DEV_BLOG_AUTHOR.name ||
          post.author.name.toLowerCase() === "methembedev",
    )
    .slice(0, 5);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.thedevblog.tech";
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteUrl}${DEV_BLOG_AUTHOR.slug}#person`,
    name: DEV_BLOG_AUTHOR.name,
    url: `${siteUrl}${DEV_BLOG_AUTHOR.slug}`,
    jobTitle: "Founder and editor, The DevBlog",
    description: DEV_BLOG_AUTHOR.bio,
    sameAs: ["https://github.com/justcode1105"],
    knowsAbout: DEV_BLOG_AUTHOR.coverage,
    worksFor: { "@id": `${siteUrl}/#organization` },
  };

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb]">Founder and editor, The DevBlog</p>
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">{DEV_BLOG_AUTHOR.name}</h1>
      <div className="mt-8 space-y-6 text-lg leading-8 text-[#0f172a]/75">
        <p>{DEV_BLOG_AUTHOR.bio}</p>
        <p>Methembe started The DevBlog to explain technology news in plain language for people who build things: what a new tool or incident means, and what to do next.</p>
      </div>

      <section className="mt-10">
        <h2 className="text-2xl font-bold tracking-tight">Coverage areas</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {DEV_BLOG_AUTHOR.coverage.map((area) => (
            <li key={area} className="rounded-full bg-[#dbeafe] px-4 py-2 text-sm font-semibold text-[#0f172a]/75">{area}</li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold tracking-tight">Find Methembe elsewhere</h2>
        <ul className="mt-4 space-y-2 text-base">
          <li><a className="text-[#1d4ed8] underline underline-offset-2" href="https://github.com/justcode1105" target="_blank" rel="noopener noreferrer">GitHub</a></li>
          <li><a className="text-[#1d4ed8] underline underline-offset-2" href="mailto:info@thedevblog.tech">Email</a></li>
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold tracking-tight">Recent articles</h2>
        {authorPosts.length ? (
          <ul className="mt-4 divide-y divide-[#0f172a]/10 border-y border-[#0f172a]/10">
            {authorPosts.map((post) => (
              <li key={post._id || post.slug.current} className="py-4">
                <Link className="font-semibold text-[#1d4ed8] underline underline-offset-2" href={`/blog/${post.slug.current}`}>{post.title}</Link>
                {post.publishedAt && (
                  <time className="mt-1 block text-sm text-[#0f172a]/55" dateTime={post.publishedAt}>
                    {new Date(post.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                  </time>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-base leading-7 text-[#0f172a]/65">Recent articles will appear here as they are published.</p>
        )}
      </section>
    </main>
  );
}

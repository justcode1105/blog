import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortableText } from "@portabletext/react";
import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../../../sanity/lib/client";
import { urlFor } from "../../../../sanity/lib/image";
import { isSanityConfigured } from "../../../../sanity/env";
import { SiteHeader } from "@/components/SiteHeader";
import { ShareButtons } from "@/components/ShareButtons";

export const instant = false;

type Post = {
  title: string;
  excerpt?: string;
  publishedAt?: string;
  coverImage?: unknown;
  body?: React.ReactNode;
};

const demoPost: Post = {
  title: "Make room for better ideas",
  excerpt: "A small field guide to noticing more and creating with intention.",
  publishedAt: "2026-11-18",
  body: [
    { _key: "1", _type: "block", style: "normal", children: [{ _type: "span", text: "Good ideas rarely arrive because we demand them. They tend to appear at the edge of attention—during a walk, in the pause before a meeting, or while an entirely ordinary task gives the mind enough room to wander." }] },
    { _key: "2", _type: "block", style: "h2", children: [{ _type: "span", text: "Leave a little space" }] },
    { _key: "3", _type: "block", style: "normal", children: [{ _type: "span", text: "The strongest creative routines are not always the most ambitious ones. Often, they begin by protecting a small amount of unclaimed time. Keep a notebook nearby. Take the slower route. Begin before you feel ready." }] },
  ] as unknown as React.ReactNode,
};

async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity", "posts", `post:${slug}`);

  if (!isSanityConfigured) {
    return slug === "make-room-for-better-ideas" ? demoPost : null;
  }
  const post = await client.fetch<Post | null>(
    `*[_type == "post" && slug.current == $slug][0]{title,excerpt,publishedAt,coverImage,body}`,
    { slug },
  );
  if (post) return post;
  return slug === "make-room-for-better-ideas" ? demoPost : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      images: ["/" + `blog/${slug}/opengraph-image`],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://digest.thedevblog.tech";
  const shareUrl = `${siteUrl}/blog/${slug}`;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl px-6 pb-20 md:px-10">
        <article>
          <header className="pb-10 pt-12 text-center md:pt-16">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#648c2d]">From the journal</p>
            <h1 className="mx-auto max-w-3xl text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="mx-auto mt-7 max-w-2xl text-xl leading-8 text-[#17211b]/65">{post.excerpt}</p>
            )}
            {post.publishedAt && (
              <p className="mt-6 text-sm font-semibold text-[#17211b]/45">
                {new Date(post.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              </p>
            )}
          </header>

          <div className="aspect-[16/9] overflow-hidden rounded-[2rem] bg-[#dce3cf]">
            {post.coverImage ? (
              <img
                src={urlFor(post.coverImage).width(1600).height(900).fit("crop").url()}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-[linear-gradient(135deg,#c9dc91_0%,#9cbec1_100%)]" />
            )}
          </div>

          <div className="prose mx-auto mt-12 max-w-2xl text-lg text-[#17211b]/80">
            {post.body ? <PortableText value={post.body as never} /> : <p>New article coming soon.</p>}
          </div>

          <footer className="mx-auto mt-14 flex max-w-2xl items-center justify-between border-t border-[#17211b]/10 pt-7">
            <p className="font-bold">Share this story</p>
            <ShareButtons url={shareUrl} title={post.title} />
          </footer>
        </article>
      </main>
    </>
  );
}

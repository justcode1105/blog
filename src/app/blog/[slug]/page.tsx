import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortableText, toPlainText } from "@portabletext/react";
import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../../../sanity/lib/client";
import { urlFor } from "../../../../sanity/lib/image";
import { isSanityConfigured } from "../../../../sanity/env";
import { ShareButtons } from "@/components/ShareButtons";
import { FeedbackForm } from "@/components/FeedbackForm";
import { portableTextComponents } from "@/components/PortableTextComponents";
import { RelatedPosts, type RelatedPost } from "@/components/RelatedPosts";
import { NativeShareButton } from "@/components/NativeShareButton";
import { ViewTracker } from "@/components/ViewTracker";

export const instant = false;

type Post = {
  _id?: string;
  title: string;
  excerpt?: string;
  publishedAt?: string;
  coverImage?: unknown;
  tags?: string[];
  body?: React.ReactNode;
  author?: {
    name?: string;
    bio?: string;
    github?: string;
  };
};

const demoPost: Post = {
  title: "Make room for better ideas",
  excerpt: "A small field guide to noticing more and creating with intention.",
  publishedAt: "2026-11-18",
  author: {
    name: "methembedev",
    bio: "Creator of The DevBlog, sharing practical notes on creativity, craft, and modern technology.",
    github: "https://github.com/justcode1105",
  },
  body: [
    { _key: "1", _type: "block", style: "normal", children: [{ _type: "span", text: "Good ideas rarely arrive because we demand them. They tend to appear at the edge of attention—during a walk, in the pause before a meeting, or while an entirely ordinary task gives the mind enough room to wander." }] },
    { _key: "2", _type: "block", style: "h2", children: [{ _type: "span", text: "How do you make room for better ideas?" }] },
    { _key: "3", _type: "block", style: "normal", children: [{ _type: "span", text: "The strongest creative routines are not always the most ambitious ones. Often, they begin by protecting a small amount of unclaimed time. Keep a notebook nearby. Take the slower route. Begin before you feel ready." }] },
  ] as unknown as React.ReactNode,
};

async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife({ revalidate: 120, expire: 300 });
  cacheTag("sanity", "posts", `post:${slug}`);

  if (!isSanityConfigured) {
    return slug === "make-room-for-better-ideas" ? demoPost : null;
  }
  const post = await client.fetch<Post | null>(
    `*[_type == "post" && slug.current == $slug][0]{_id,title,excerpt,publishedAt,coverImage,tags,body,author->{name,bio,github}}`,
    { slug },
  );
  if (post) return post;
  return slug === "make-room-for-better-ideas" ? demoPost : null;
}

async function getRelatedPosts(post: Post): Promise<RelatedPost[]> {
  "use cache";
  cacheLife({ revalidate: 120, expire: 300 });
  cacheTag("sanity", "posts");

  if (!isSanityConfigured || !post._id || !post.tags?.length) return [];
  return client.fetch<RelatedPost[]>(
    `*[
      _type == "post" &&
      _id != $postId &&
      count(tags[@ in $tags]) > 0
    ] | order(publishedAt desc)[0...3]{
      _id,
      title,
      slug,
      excerpt,
      publishedAt,
      coverImage
    }`,
    { postId: post._id, tags: post.tags },
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const imageUrl = post.coverImage
    ? urlFor(post.coverImage)
        .width(1200)
        .height(630)
        .fit("crop")
        .quality(80)
        .url()
    : `/${`blog/${slug}/opengraph-image`}`;

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
      publishedTime: post.publishedAt,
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
  const relatedPosts = await getRelatedPosts(post);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://digest.thedevblog.tech";
  const shareUrl = `${siteUrl}/blog/${slug}`;
  const articleContent = post.body ? toPlainText(post.body as never) : "";
  const authorName = post.author?.name || "methembedev";
  const authorUrl = post.author?.github || "https://github.com/justcode1105";
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${shareUrl}#article`,
    headline: post.title,
    description: post.excerpt,
    url: shareUrl,
    mainEntityOfPage: shareUrl,
    datePublished: post.publishedAt,
    author: {
      "@type": "Person",
      name: authorName,
      url: authorUrl,
      description: post.author?.bio,
    },
    publisher: { "@id": `${siteUrl}/#organization` },
  };

  return (
    <>
      <main className="mx-auto w-full max-w-4xl px-6 pb-20 md:px-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
        />
        <article>
          <header className="pb-10 pt-12 text-center md:pt-16">
            <div className="relative mx-auto max-w-3xl">
              <h1 className="mx-auto max-w-3xl px-14 text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:px-16 md:text-7xl">
                {post.title}
              </h1>
              <div className="absolute right-0 top-0">
                <NativeShareButton
                  url={shareUrl}
                  title={post.title}
                  text={[post.excerpt, articleContent].filter(Boolean).join("\n\n")}
                />
              </div>
            </div>
            {post.excerpt && (
              <p className="mx-auto mt-7 max-w-2xl text-xl leading-8 text-[#0f172a]/65">{post.excerpt}</p>
            )}
            {post.publishedAt && (
              <p className="mt-6 text-sm font-semibold text-[#0f172a]/45">
                {new Date(post.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              </p>
            )}
          </header>

          <div className="aspect-[16/9] overflow-hidden rounded-[2rem] bg-[#dbeafe]">
            {post.coverImage ? (
              <img
                src={urlFor(post.coverImage).width(1600).height(900).fit("crop").url()}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-[linear-gradient(135deg,#bfdbfe_0%,#93c5fd_100%)]" />
            )}
          </div>

          <div className="prose mx-auto mt-12 max-w-2xl text-lg text-[#0f172a]/80">
            {post.body ? (
              <PortableText value={post.body as never} components={portableTextComponents} />
            ) : (
              <p>New article coming soon.</p>
            )}
          </div>

          <FeedbackForm postId={post._id || `demo:${slug}`} />
          {isSanityConfigured && process.env.SANITY_API_WRITE_TOKEN && <ViewTracker slug={slug} />}
          <RelatedPosts posts={relatedPosts} />

          <footer className="mx-auto mt-14 flex max-w-2xl items-center justify-between border-t border-[#0f172a]/10 pt-7">
            <div>
              <p className="font-bold">Written by {authorName}</p>
              {post.author?.bio && (
                <p className="mt-2 max-w-md text-sm leading-6 text-[#0f172a]/65">{post.author.bio}</p>
              )}
            </div>
            <ShareButtons
              url={shareUrl}
              title={post.title}
              excerpt={post.excerpt}
              content={articleContent}
            />
          </footer>
        </article>
      </main>
    </>
  );
}

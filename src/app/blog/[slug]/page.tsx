import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PortableText, toPlainText } from "@portabletext/react";
import { cacheLife, cacheTag } from "next/cache";
import type { SanityImageSource } from "@sanity/image-url";
import { client } from "../../../../sanity/lib/client";
import { hasImageAsset, imageSizeAtMost, urlForAtMost } from "../../../../sanity/lib/image";
import { isSanityConfigured } from "../../../../sanity/env";
import { getPostCategory } from "@/lib/categories";
import { DEV_BLOG_AUTHOR } from "@/lib/editorial";
import { ShareButtons } from "@/components/ShareButtons";
import { FeedbackForm } from "@/components/FeedbackForm";
import { portableTextComponents } from "@/components/PortableTextComponents";
import { ImageCredits } from "@/components/ImageCredits";
import { RelatedPosts, type RelatedPost } from "@/components/RelatedPosts";
import { NativeShareButton } from "@/components/NativeShareButton";
import { ViewTracker } from "@/components/ViewTracker";
import { CommentSection } from "@/components/CommentSection";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { hasPremiumAccess } from "@/lib/premium";
import { decryptPremiumContent } from "@/lib/premium-content-crypto";
import type { ImageRights } from "@/lib/image-rights";

export const instant = false;

type Post = {
  _id?: string;
  title: string;
  excerpt?: string;
  isPremium?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
  _createdAt?: string;
  _updatedAt?: string;
  publishedAt?: string;
  category?: string;
  coverImage?: SanityImageSource & ImageRights;
  tags?: string[];
  sources?: Array<{ title: string; url: string }>;
  originalContribution?: string;
  correctionNote?: string;
  correctionDate?: string;
  premiumContentId?: string;
  body?: Array<{
    _type?: string;
    style?: string;
    children?: Array<{ text?: string }>;
  }>;
  author?: {
    name?: string;
    bio?: string;
    github?: string;
  };
};

async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife({ revalidate: 120, expire: 300 });
  cacheTag("sanity", "posts", `post:${slug}`);

  if (!isSanityConfigured) return null;
  const post = await client.fetch<Post | null>(
    `*[_type == "post" && slug.current == $slug][0]{_id,_createdAt,_updatedAt,title,excerpt,isPremium,premiumContentId,seoTitle,seoDescription,keywords,"publishedAt":coalesce(publishedAt,_createdAt),category,coverImage{...,asset->{_id,metadata{dimensions}}},tags,author->{name,bio,github}}`,
    { slug },
  );
  return post;
}

async function getPremiumPostContent(
  premiumContentId: string,
): Promise<Pick<Post, "sources" | "originalContribution" | "correctionNote" | "correctionDate" | "body">> {
  if (!process.env.SANITY_API_READ_TOKEN) {
    throw new Error("SANITY_API_READ_TOKEN is required to read premium content");
  }

  const document = await client.getDocument<{
    _type: string;
    encryptedPayload?: string;
  }>(premiumContentId);
  if (
    document?._type !== "premiumContent" ||
    typeof document.encryptedPayload !== "string" ||
    !document.encryptedPayload
  ) {
    throw new Error(`Premium content document ${premiumContentId} is missing`);
  }

  return JSON.parse(
    decryptPremiumContent(premiumContentId, document.encryptedPayload),
  ) as Pick<Post, "sources" | "originalContribution" | "correctionNote" | "correctionDate" | "body">;
}

async function getPostContent(postId: string): Promise<Pick<Post, "sources" | "originalContribution" | "correctionNote" | "correctionDate" | "body">> {
  "use cache";
  cacheLife({ revalidate: 120, expire: 300 });
  cacheTag("sanity", "posts", `post:${postId}`);

  return client.fetch<Pick<Post, "sources" | "originalContribution" | "correctionNote" | "correctionDate" | "body">>(
    `*[_type == "post" && _id == $postId][0]{sources[]{title,url},originalContribution,correctionNote,correctionDate,body}`,
    { postId },
  );
}

async function getRelatedPosts(post: Post): Promise<RelatedPost[]> {
  "use cache";
  cacheLife({ revalidate: 120, expire: 300 });
  cacheTag("sanity", "posts");

  if (!isSanityConfigured) return [];
  if (!post._id) return [];
  const related = post.tags?.length
    ? await client.fetch<RelatedPost[]>(
    `*[
      _type == "post" &&
      _id != $postId &&
      count(tags[@ in $tags]) > 0
    ] | order(publishedAt desc)[0...20]{
      _id,
      title,
      slug,
      excerpt,
      publishedAt,
      coverImage{...,asset->{_id,metadata{dimensions}}},
      tags
    }`,
    { postId: post._id, tags: post.tags },
    )
    : [];
  if (related.length) {
    const tagOrder = new Map(post.tags?.map((tag, index) => [tag, index]) || []);
    return related
      .sort((a, b) => {
        const sharedTagsA = a.tags?.filter((tag) => tagOrder.has(tag)).length || 0;
        const sharedTagsB = b.tags?.filter((tag) => tagOrder.has(tag)).length || 0;
        if (sharedTagsA !== sharedTagsB) return sharedTagsB - sharedTagsA;
        return (b.publishedAt || "").localeCompare(a.publishedAt || "");
      })
      .slice(0, 6);
  }
  return client.fetch<RelatedPost[]>(
    `*[_type == "post" && _id != $postId] | order(publishedAt desc)[0...6]{
      _id,title,slug,excerpt,publishedAt,coverImage{...,asset->{_id,metadata{dimensions}}}
    }`,
    { postId: post._id },
  );
}

function getQuestionAnswers(body: Post["body"]) {
  if (!body) return [];

  const questions: Array<{ question: string; answer: string }> = [];
  for (let index = 0; index < body.length; index += 1) {
    const block = body[index];
    if (
      block._type !== "block" ||
      !["h2", "h3"].includes(block.style || "") ||
      !block.children
    ) {
      continue;
    }

    const question = block.children.map((child) => child.text || "").join("").trim();
    if (!question.endsWith("?")) continue;

    for (let nextIndex = index + 1; nextIndex < body.length; nextIndex += 1) {
      const answerBlock = body[nextIndex];
      if (answerBlock._type !== "block") continue;
      if (["h2", "h3", "h4"].includes(answerBlock.style || "")) break;
      if (!answerBlock.children) continue;

      const answer = answerBlock.children.map((child) => child.text || "").join("").trim();
      if (answer) {
        questions.push({ question, answer });
        break;
      }
    }
  }
  return questions.slice(0, 10);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const title = post.seoTitle || post.title;
  const description =
    post.seoDescription ||
    post.excerpt ||
    `Read ${post.title} on The DevBlog.`;
  const imageUrl = hasImageAsset(post.coverImage)
    ? urlForAtMost(post.coverImage, 1200, 630)
    : `/${`blog/${slug}/opengraph-image`}`;

  return {
    title,
    description,
    keywords: post.keywords,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title,
      description,
      type: "article",
      images: [
        {
          url: imageUrl,
          width: hasImageAsset(post.coverImage) ? imageSizeAtMost(post.coverImage, 1200, 630).width : 1200,
          height: hasImageAsset(post.coverImage) ? imageSizeAtMost(post.coverImage, 1200, 630).height : 630,
          alt: post.title,
        },
      ],
      publishedTime: post.publishedAt,
      modifiedTime: post._updatedAt || post.publishedAt,
      section: getPostCategory(post).name,
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const postTeaser = await getPost(slug);
  if (!postTeaser) notFound();

  let canReadFullArticle = !postTeaser.isPremium;
  if (postTeaser.isPremium) {
    const { userId } = await auth();
    if (userId) {
      const clerk = await clerkClient();
      const user = await clerk.users.getUser(userId);
      canReadFullArticle = hasPremiumAccess(user.publicMetadata);
    }
  }

  const post = {
    ...postTeaser,
    ...(canReadFullArticle && postTeaser.isPremium && postTeaser.premiumContentId
      ? await getPremiumPostContent(postTeaser.premiumContentId)
      : canReadFullArticle && postTeaser._id
        ? await getPostContent(postTeaser._id)
        : {}),
  };
  const relatedPosts = await getRelatedPosts(post);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.thedevblog.tech";
  const shareUrl = `${siteUrl}/blog/${slug}`;
  const articleContent = post.body ? toPlainText(post.body as never) : "";
  const storedAuthorName = post.author?.name?.trim();
  const isSiteAuthor =
    !storedAuthorName || storedAuthorName.toLowerCase() === "methembedev";
  const authorName = isSiteAuthor ? DEV_BLOG_AUTHOR.name : storedAuthorName;
  const authorBio = isSiteAuthor ? DEV_BLOG_AUTHOR.bio : post.author?.bio;
  const authorUrl = `${siteUrl}${DEV_BLOG_AUTHOR.slug}`;
  const questionAnswers = getQuestionAnswers(post.body);
  const publishedAt = post.publishedAt || post._createdAt;
  const modifiedAt = post._updatedAt || publishedAt;
  const sectionName = getPostCategory(post).name;
  const articleImage = hasImageAsset(post.coverImage)
    ? urlForAtMost(post.coverImage, 1200, 630)
    : `${siteUrl}/icon-512x512.png`;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": `${shareUrl}#article`,
    headline: post.title,
    description: post.excerpt,
    url: shareUrl,
    mainEntityOfPage: shareUrl,
    datePublished: publishedAt,
    dateModified: modifiedAt,
    keywords: post.keywords?.join(", "),
    articleSection: sectionName,
    wordCount: articleContent ? articleContent.split(/\s+/).filter(Boolean).length : undefined,
    image: articleImage,
    author: {
      "@type": "Person",
      "@id": `${siteUrl}${DEV_BLOG_AUTHOR.slug}#person`,
      name: authorName,
      url: authorUrl,
      description: authorBio,
    },
    publisher: { "@id": `${siteUrl}/#organization` },
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Articles",
        item: `${siteUrl}/latest`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: shareUrl,
      },
    ],
  };
  const faqSchema = questionAnswers.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: questionAnswers.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: {
            "@type": "Answer",
            text: answer,
          },
        })),
      }
    : null;

  return (
    <>
      <main className="mx-auto w-full max-w-6xl px-6 pb-20 md:px-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        {faqSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
          />
        )}
        <article>
          <header className="pb-10 pt-12 text-center md:pt-16">
            <div className="relative mx-auto flex max-w-3xl flex-col">
              <h1 className="order-1 mx-auto w-full max-w-3xl break-words text-[clamp(1.375rem,6.5vw,2.5rem)] font-bold leading-[1.05] tracking-[-0.05em] text-balance sm:pr-14 sm:text-5xl md:px-16 md:text-7xl">
                {post.title}
              </h1>
              <div className="relative order-2 mt-4 flex justify-end sm:absolute sm:right-0 sm:top-0 sm:mt-0">
                <NativeShareButton
                  url={shareUrl}
                  title={post.title}
                  text={post.excerpt || `Read ${post.title} on The DevBlog`}
                />
              </div>
            </div>
            {post.excerpt && (
              <p className="mx-auto mt-7 max-w-2xl text-xl leading-8 text-[#0f172a]/65">{post.excerpt}</p>
            )}
            {canReadFullArticle && post.originalContribution && (
              <aside className="mx-auto mt-6 max-w-2xl rounded-2xl border border-[#2563eb]/20 bg-[#eff6ff] px-5 py-4 text-left">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1d4ed8]">The practical takeaway</p>
                <p className="mt-2 text-sm leading-6 text-[#0f172a]/75">{post.originalContribution}</p>
              </aside>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm font-semibold text-[#0f172a]/55">
              {publishedAt && (
                <p>
                  Published{" "}
                  <time dateTime={publishedAt}>
                    {new Date(publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                  </time>
                </p>
              )}
              {modifiedAt && modifiedAt !== publishedAt && (
                <p>
                  Updated{" "}
                  <time dateTime={modifiedAt}>
                    {new Date(modifiedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                  </time>
                </p>
              )}
            </div>
            {canReadFullArticle && post.correctionNote && (
              <aside className="mx-auto mt-6 max-w-3xl rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 text-left text-sm leading-6 text-amber-950" aria-label="Correction notice">
                <p className="font-bold">
                  Correction{post.correctionDate ? ` — ${new Date(post.correctionDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}` : ""}:
                </p>
                <p className="mt-1">{post.correctionNote}</p>
              </aside>
            )}
          </header>

          <div className="grid gap-10 lg:grid-cols-[minmax(0,720px)_280px] lg:justify-between">
            <div className="min-w-0">
              <figure>
                <div className="aspect-[16/9] overflow-hidden rounded-[2rem] bg-[#dbeafe]">
                  {hasImageAsset(post.coverImage) ? (
                    <img
                      src={urlForAtMost(post.coverImage, 1600, 900)}
                      alt={post.coverImage.alt || post.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-[linear-gradient(135deg,#bfdbfe_0%,#93c5fd_100%)]" />
                  )}
                </div>
                {hasImageAsset(post.coverImage) && (
                  <ImageCredits
                    credit={post.coverImage.credit}
                    licence={post.coverImage.licence}
                    sourceUrl={post.coverImage.sourceUrl}
                  />
                )}
              </figure>

              <div className="prose mx-auto mt-12 max-w-2xl text-lg text-[#0f172a]/80">
                {!canReadFullArticle ? (
                  <aside className="rounded-2xl border border-[#2563eb]/20 bg-[#eff6ff] px-6 py-7 text-center">
                    <h2 className="text-xl font-bold text-[#0f172a]">Premium article</h2>
                    <p className="mt-2 text-sm leading-6 text-[#0f172a]/70">
                      This article is for premium members. Join to read the full story.
                    </p>
                    <Link
                      href="/pricing"
                      className="mt-5 inline-flex rounded-full bg-[#2563eb] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1d4ed8]"
                    >
                      View the $5 monthly plan
                    </Link>
                  </aside>
                ) : post.body ? (
                  <PortableText value={post.body as never} components={portableTextComponents} />
                ) : (
                  <p>New article coming soon.</p>
                )}
              </div>

              {canReadFullArticle && post.sources?.length ? (
                <section className="mx-auto mt-10 max-w-2xl border-t border-[#0f172a]/10 pt-6" aria-labelledby="primary-sources-heading">
                  <h2 id="primary-sources-heading" className="text-lg font-bold">Primary sources</h2>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
                    {post.sources.map((source) => (
                      <li key={source.url}>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#1d4ed8] underline underline-offset-2"
                        >
                          {source.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <FeedbackForm postId={post._id || `article:${slug}`} />
              <CommentSection postId={post._id || `article:${slug}`} />
              {isSanityConfigured && process.env.SANITY_API_WRITE_TOKEN && <ViewTracker slug={slug} />}

              <footer className="mx-auto mt-14 flex max-w-2xl items-center justify-between border-t border-[#0f172a]/10 pt-7">
                <div>
                  <p className="font-bold">Written by <Link href={DEV_BLOG_AUTHOR.slug} className="underline underline-offset-2">{authorName}</Link></p>
                  <p className="mt-2 max-w-md text-sm leading-6 text-[#0f172a]/65">{authorBio}</p>
                </div>
                <ShareButtons
                  url={shareUrl}
                  title={post.title}
                  excerpt={post.excerpt}
                />
              </footer>
            </div>
            <RelatedPosts posts={relatedPosts} variant="sidebar" />
          </div>
        </article>
        <RelatedPosts posts={relatedPosts} variant="bottom" />
      </main>
    </>
  );
}

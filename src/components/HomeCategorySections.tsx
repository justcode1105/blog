import Link from "next/link";
import { hasImageAsset, urlForAtMost } from "../../sanity/lib/image";
import { ImageCredits } from "./ImageCredits";
import {
  getPostsForCategory,
  type Category,
  type Post,
} from "@/lib/posts";

type HomeCategorySectionsProps = {
  posts: Post[];
  categories: Category[];
};

const categoryPriority = [
  "cybersecurity",
  "cloud-devops",
  "software-developer-tools",
  "ai-machine-learning",
  "tech-business",
  "mobile-gadgets",
];

export function HomeCategorySections({
  posts,
  categories,
}: HomeCategorySectionsProps) {
  const visibleCategories = categories
    .filter((category) => getPostsForCategory(posts, category.slug).length > 0)
    .sort(
      (a, b) =>
        categoryPriority.indexOf(a.slug) - categoryPriority.indexOf(b.slug),
    )
    .slice(0, 4);
  const categorySections = visibleCategories.map((category) =>
    getPostsForCategory(posts, category.slug).slice(0, 5),
  );

  const formatDate = (date?: string) =>
    date
      ? new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : "Date unavailable";

  const postImage = (post: Post, index: number, size: { width: number; height: number }) => (
    <figure>
      <Link href={`/blog/${post.slug.current}`} className="group block">
        <div className="relative overflow-hidden bg-[#dbeafe]" style={{ aspectRatio: `${size.width} / ${size.height}` }}>
          {hasImageAsset(post.coverImage) ? (
            <img
              src={urlForAtMost(post.coverImage, size.width, size.height)}
              alt={post.coverImage.alt || post.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
              loading="lazy"
            />
          ) : (
            <div className={`h-full w-full ${index % 3 === 0 ? "bg-[#bfdbfe]" : index % 3 === 1 ? "bg-[#93c5fd]" : "bg-[#dbeafe]"}`} aria-hidden="true" />
          )}
        </div>
      </Link>
      {hasImageAsset(post.coverImage) && (
        <ImageCredits
          credit={post.coverImage.credit}
          licence={post.coverImage.licence}
          sourceUrl={post.coverImage.sourceUrl}
        />
      )}
    </figure>
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-6 pb-16 pt-4 md:px-10">
      {categorySections.map((categoryPosts, categoryIndex) => {
        if (!categoryPosts.length) return null;
        const category = visibleCategories[categoryIndex].name;
        const categorySlug = visibleCategories[categoryIndex].slug;
        return (
          <section
            key={categorySlug}
            className="border-t-2 border-[#0f172a] pb-10 pt-7"
          >
            <div className="mb-6 flex items-baseline gap-3">
              <h2 className="text-3xl font-bold tracking-[-0.05em]">{category}</h2>
              <Link
                href={`/topics/${categorySlug}`}
                className="text-xs font-bold text-[#2563eb]"
              >
                See all <span aria-hidden="true">›</span>
              </Link>
            </div>

            {categoryIndex === 0 ? (
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,.95fr)]">
                {categoryPosts[0] && (
                  <article>
                    {postImage(categoryPosts[0], 0, { width: 800, height: 520 })}
                    <Link href={`/blog/${categoryPosts[0].slug.current}`} className="group">
                      <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">{category}</p>
                      <h3 className="mt-2 text-2xl font-bold leading-tight tracking-[-0.035em] transition group-hover:text-[#2563eb]">
                        {categoryPosts[0].title}
                      </h3>
                      {categoryPosts[0].excerpt && (
                        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#0f172a]/65">{categoryPosts[0].excerpt}</p>
                      )}
                      <time dateTime={categoryPosts[0].publishedAt} className="mt-3 block text-xs text-[#0f172a]/50">
                        {formatDate(categoryPosts[0].publishedAt)}
                      </time>
                    </Link>
                  </article>
                )}
                <div>
                  {categoryPosts.slice(1).map((post) => (
                    <article
                      key={post.slug.current}
                      className="grid grid-cols-[minmax(0,1fr)_150px] gap-4 border-b border-[#0f172a]/10 py-4 first:pt-0"
                    >
                      <div>
                        <Link href={`/blog/${post.slug.current}`} className="group">
                          <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-[#2563eb]">{category}</p>
                          <h3 className="font-bold leading-5 transition group-hover:text-[#2563eb]">{post.title}</h3>
                          <time className="mt-2 block text-xs text-[#0f172a]/50">{formatDate(post.publishedAt)}</time>
                        </Link>
                      </div>
                      {postImage(post, 1, { width: 300, height: 180 })}
                    </article>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {categoryPosts.map((post, index) => (
                  <article key={post.slug.current}>
                      {postImage(post, index + categoryIndex, { width: 640, height: 390 })}
                      <Link href={`/blog/${post.slug.current}`} className="group">
                      <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">{category}</p>
                      <h3 className="mt-2 text-xl font-bold leading-tight tracking-[-0.035em] transition group-hover:text-[#2563eb]">
                        {post.title}
                      </h3>
                      {post.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#0f172a]/65">{post.excerpt}</p>}
                      <time dateTime={post.publishedAt} className="mt-3 block text-xs text-[#0f172a]/50">
                        {formatDate(post.publishedAt)}
                      </time>
                      <span className="mt-4 block text-xs font-bold text-[#2563eb]">Read more <span aria-hidden="true">›</span></span>
                      </Link>
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

import Link from "next/link";
import { connection } from "next/server";
import { hasImageAsset, urlForAtMost } from "../../sanity/lib/image";
import {
  getPostsForCategory,
  type Category,
  type Post,
} from "@/lib/posts";

type HomeCategorySectionsProps = {
  posts: Post[];
  categories: Category[];
};

function getRandomCategories(categories: Category[]): Category[] {
  const shuffled = categories.filter((category) => category.count >= 2);

  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled.slice(0, 4);
}

export async function HomeCategorySections({
  posts,
  categories,
}: HomeCategorySectionsProps) {
  await connection();

  const visibleCategories = getRandomCategories(categories);
  const categorySections = visibleCategories.map((category) =>
    getPostsForCategory(posts, category.slug).slice(0, 4),
  );
  const recommendedCategories = categories.filter((category) => category.count >= 2).slice(0, 6);
  const recommendedSections = recommendedCategories.map((category) =>
    getPostsForCategory(posts, category.slug).slice(0, 5),
  );

  const formatDate = (date?: string) =>
    date
      ? new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : "Date unavailable";

  const postImage = (post: Post, index: number, size: { width: number; height: number }) => (
    <div className="relative overflow-hidden bg-[#dbeafe]" style={{ aspectRatio: `${size.width} / ${size.height}` }}>
      {hasImageAsset(post.coverImage) ? (
        <img
          src={urlForAtMost(post.coverImage, size.width, size.height)}
          alt=""
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className={`h-full w-full ${index % 3 === 0 ? "bg-[#bfdbfe]" : index % 3 === 1 ? "bg-[#93c5fd]" : "bg-[#dbeafe]"}`} />
      )}
    </div>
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
                  <Link href={`/blog/${categoryPosts[0].slug.current}`} className="group">
                    <article>
                      {postImage(categoryPosts[0], 0, { width: 800, height: 520 })}
                      <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">{category}</p>
                      <h3 className="mt-2 text-2xl font-bold leading-tight tracking-[-0.035em] transition group-hover:text-[#2563eb]">
                        {categoryPosts[0].title}
                      </h3>
                      {categoryPosts[0].excerpt && (
                        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#0f172a]/65">{categoryPosts[0].excerpt}</p>
                      )}
                    </article>
                  </Link>
                )}
                <div>
                  {categoryPosts.slice(1).map((post) => (
                    <Link
                      href={`/blog/${post.slug.current}`}
                      key={post.slug.current}
                      className="group grid grid-cols-[minmax(0,1fr)_150px] gap-4 border-b border-[#0f172a]/10 py-4 first:pt-0"
                    >
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-[#2563eb]">{category}</p>
                        <h3 className="font-bold leading-5 transition group-hover:text-[#2563eb]">{post.title}</h3>
                        <time className="mt-2 block text-xs text-[#0f172a]/50">{formatDate(post.publishedAt)}</time>
                      </div>
                      {postImage(post, 1, { width: 300, height: 180 })}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {categoryPosts.slice(0, 3).map((post, index) => (
                  <Link href={`/blog/${post.slug.current}`} key={post.slug.current} className="group">
                    <article>
                      {postImage(post, index + categoryIndex, { width: 640, height: 390 })}
                      <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">{category}</p>
                      <h3 className="mt-2 text-xl font-bold leading-tight tracking-[-0.035em] transition group-hover:text-[#2563eb]">
                        {post.title}
                      </h3>
                      {post.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#0f172a]/65">{post.excerpt}</p>}
                      <span className="mt-4 block text-xs font-bold text-[#2563eb]">Read more <span aria-hidden="true">›</span></span>
                    </article>
                  </Link>
                ))}
              </div>
            )}
          </section>
        );
      })}

      {recommendedSections.some((section) => section.length) && (
        <section className="border-t-2 border-[#0f172a] pt-7">
          <h2 className="mb-6 text-3xl font-bold tracking-[-0.05em]">Recommended reads</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {recommendedSections.map((section, index) => {
              const category = recommendedCategories[index].name;
              if (!category || !section.length) return null;
              const [lead, ...rest] = section;
              return (
                <div key={category} className="border border-[#0f172a]/10 bg-white p-4">
                  <h3 className="mb-4 text-xl font-bold">{category}</h3>
                  {lead && (
                    <Link href={`/blog/${lead.slug.current}`} className="group mb-4 block">
                      {postImage(lead, index, { width: 560, height: 300 })}
                      <span className="mt-3 block text-sm font-bold leading-5 transition group-hover:text-[#2563eb]">{lead.title}</span>
                    </Link>
                  )}
                  <ul className="space-y-3">
                    {rest.map((post) => (
                      <li key={post.slug.current}>
                        <Link href={`/blog/${post.slug.current}`} className="group flex items-start gap-2 text-sm font-bold leading-5">
                          <span className="mt-2 h-0 w-0 border-y-4 border-l-[6px] border-y-transparent border-l-[#2563eb]" />
                          <span className="transition group-hover:text-[#2563eb]">{post.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export const POST_CATEGORIES = [
  {
    name: "AI & Machine Learning",
    slug: "ai-machine-learning",
  },
  {
    name: "Cybersecurity",
    slug: "cybersecurity",
  },
  {
    name: "Software & Developer Tools",
    slug: "software-developer-tools",
  },
  {
    name: "Cloud & DevOps",
    slug: "cloud-devops",
  },
  {
    name: "Mobile & Gadgets",
    slug: "mobile-gadgets",
  },
  {
    name: "Tech Business",
    slug: "tech-business",
  },
] as const;

export type PostCategory = (typeof POST_CATEGORIES)[number];

export function getPostCategory(
  post: { title?: string; tags?: string[]; category?: string },
): PostCategory {
  const explicitCategory = POST_CATEGORIES.find(
    (category) =>
      category.slug === post.category ||
      category.name.toLowerCase() === post.category?.toLowerCase(),
  );
  if (explicitCategory) return explicitCategory;

  // Fallback only for legacy data without explicit category
  if (process.env.NODE_ENV === "development") {
    console.warn(
      `Post "${post.title}" has no valid category. Defaulting to "${POST_CATEGORIES[2].name}".`,
    );
  }
  return POST_CATEGORIES[2];
}

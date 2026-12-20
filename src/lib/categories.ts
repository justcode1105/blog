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

function findPostCategory(value: string | undefined) {
  if (!value) return undefined;
  const normalizedValue = value.trim().toLowerCase();
  const normalizedSlug = normalizedValue
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return POST_CATEGORIES.find(
    (category) =>
      category.slug === normalizedSlug ||
      category.slug === normalizedValue ||
      category.name.toLowerCase() === normalizedValue,
  );
}

export function getPostCategory(
  post: { title?: string; tags?: string[]; category?: string },
): PostCategory {
  const explicitCategory = findPostCategory(post.category);
  if (explicitCategory) return explicitCategory;

  const taggedCategory = post.tags
    ?.map(findPostCategory)
    .find((category) => category !== undefined);
  if (taggedCategory) return taggedCategory;

  // Fallback only for legacy data without explicit category
  if (process.env.NODE_ENV === "development") {
    console.warn(
      `Post "${post.title}" has no valid category. Defaulting to "${POST_CATEGORIES[2].name}".`,
    );
  }
  return POST_CATEGORIES[2];
}

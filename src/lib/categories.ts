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

const categoryMatchers: Record<PostCategory["slug"], string[]> = {
  "ai-machine-learning": [
    " ai ",
    "ai agent",
    "ai assistant",
    "ai tool",
    "chatgpt",
    "gemini",
    "llm",
    "machine learning",
    "openai",
    "physical ai",
    "robot",
    "robotics",
  ],
  cybersecurity: [
    "attack",
    "crash loop",
    "cybersecurity",
    "exploit",
    "hack",
    "hacking",
    "incident response",
    "malware",
    "prompt injection",
    "risk",
    "security",
    "social engineering",
    "supply chain",
    "third party risk",
    "vulnerability",
    "zero day",
  ],
  "software-developer-tools": [
    "api",
    "app",
    "automation",
    "backend development",
    "bot api",
    "cms",
    "database",
    "developer",
    "firebase",
    "javascript",
    "nextjs",
    "programming",
    "sanity",
    "saas",
    "software",
    "supabase",
    "telegram",
    "typescript",
    "web",
  ],
  "cloud-devops": [
    "cloud",
    "devops",
    "failover",
    "infrastructure",
    "outage",
    "reliability",
    "resilience",
  ],
  "mobile-gadgets": [
    "android",
    "apple",
    "foldable",
    "galaxy",
    "gadget",
    "hardware",
    "iphone",
    "ios",
    "mobile",
    "phone",
    "samsung",
    "semiconductor",
    "smartphone",
    "xiaomi",
  ],
  "tech-business": [
    "binance",
    "business",
    "ceo",
    "enterprise",
    "leadership",
    "startup",
    "venture",
  ],
};

const categoryMatchOrder: PostCategory["slug"][] = [
  "cybersecurity",
  "tech-business",
  "ai-machine-learning",
  "cloud-devops",
  "mobile-gadgets",
  "software-developer-tools",
];

function normalizedText(post: { title?: string; tags?: string[] }) {
  const text = `${post.title || ""} ${(post.tags || []).join(" ")}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ");
  return ` ${text.trim()} `;
}

export function getPostCategory(
  post: { title?: string; tags?: string[]; category?: string },
): PostCategory {
  const explicitCategory = POST_CATEGORIES.find(
    (category) =>
      category.slug === post.category ||
      category.name.toLowerCase() === post.category?.toLowerCase(),
  );
  if (explicitCategory) return explicitCategory;

  const text = normalizedText(post);
  for (const slug of categoryMatchOrder) {
    const category = POST_CATEGORIES.find((item) => item.slug === slug);
    if (!category) continue;
    if (
      categoryMatchers[category.slug].some((matcher) =>
        text.includes(` ${matcher.trim().toLowerCase()} `),
      )
    ) {
      return category;
    }
  }

  return POST_CATEGORIES[2];
}

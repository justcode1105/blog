import type { Metadata } from "next";

const siteName = "The DevBlog";

export function createPublicPageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      siteName,
      title,
      description,
    },
  };
}

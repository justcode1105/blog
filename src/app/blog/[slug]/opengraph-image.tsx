import { ImageResponse } from "next/og";
import { cacheLife, cacheTag } from "next/cache";
import { client } from "../../../../sanity/lib/client";
import { isSanityConfigured } from "../../../../sanity/env";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  "use cache";
  cacheLife({ revalidate: 120, expire: 300 });
  cacheTag("sanity", "posts");

  const { slug } = await params;
  let title = "Stories worth keeping.";

  if (isSanityConfigured) {
    const post = await client.fetch(
      `*[_type == "post" && slug.current == $slug][0]{title}`,
      { slug },
    );
    if (post?.title) title = post.title;
  } else if (slug === "make-room-for-better-ideas") {
    title = "Make room for better ideas";
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#bfdbfe",
          color: "#0f172a",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, fontWeight: 700 }}>THE DEVBLOG</div>
        <div style={{ maxWidth: 1000, fontSize: 78, lineHeight: 1, fontWeight: 800, letterSpacing: "-5px" }}>
          {title}
        </div>
      </div>
    ),
    size,
  );
}

import { revalidateTag } from "next/cache";
import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "../../../../sanity/env";
import { NextResponse } from "next/server";

type ViewBody = {
  slug?: unknown;
};

export async function POST(request: Request) {
  let body: ViewBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  if (typeof body.slug !== "string" || body.slug.length === 0 || body.slug.length > 96) {
    return NextResponse.json({ success: false, error: "A valid post slug is required" }, { status: 400 });
  }

  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!isSanityConfigured || !token) {
    return NextResponse.json(
      { success: false, error: "View tracking is not configured" },
      { status: 503 },
    );
  }

  const writeClient = createClient({
    projectId,
    dataset,
    apiVersion,
    token,
    useCdn: false,
  });

  try {
    const post = await writeClient.fetch<{ _id: string } | null>(
      `*[_type == "post" && slug.current == $slug][0]{_id}`,
      { slug: body.slug },
    );
    if (!post) {
      return NextResponse.json({ success: false, error: "Post not found" }, { status: 404 });
    }

    await writeClient
      .patch(post._id)
      .setIfMissing({ views: 0 })
      .inc({ views: 1 })
      .commit();
    revalidateTag("posts", "max");
    revalidateTag(`post:${body.slug}`, "max");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Unable to record article view", error);
    return NextResponse.json(
      { success: false, error: "The article view could not be recorded" },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "../../../../sanity/env";

type CommentBody = {
  postId?: unknown;
  name?: unknown;
  message?: unknown;
  website?: unknown;
};

type Comment = {
  _id: string;
  name: string;
  message: string;
  submittedAt: string;
};

export async function GET(request: Request) {
  const postId = new URL(request.url).searchParams.get("postId");
  if (!postId || postId.length > 200) {
    return NextResponse.json(
      { success: false, error: "A valid post ID is required" },
      { status: 400 },
    );
  }

  if (!isSanityConfigured) {
    return NextResponse.json({ success: true, comments: [] });
  }

  const readClient = createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: false,
  });

  try {
    const comments = await readClient.fetch<Comment[]>(
      `*[_type == "comment" && postId == $postId && approved == true] | order(submittedAt desc)[0...100]{
        _id,name,message,submittedAt
      }`,
      { postId },
    );
    return NextResponse.json({ success: true, comments });
  } catch (error) {
    console.error("Unable to load comments", error);
    return NextResponse.json(
      { success: false, error: "Comments could not be loaded" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: CommentBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  // Honeypot: bots that fill this hidden field are silently rejected.
  if (typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json({ success: true, pending: true });
  }

  if (
    typeof body.postId !== "string" ||
    body.postId.length === 0 ||
    body.postId.length > 200 ||
    typeof body.name !== "string" ||
    body.name.trim().length < 2 ||
    body.name.trim().length > 80 ||
    typeof body.message !== "string" ||
    body.message.trim().length < 2 ||
    body.message.trim().length > 2000
  ) {
    return NextResponse.json(
      { success: false, error: "Enter a name and a comment between 2 and 2000 characters" },
      { status: 400 },
    );
  }

  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!isSanityConfigured || !token) {
    return NextResponse.json(
      { success: false, error: "Comment storage is not configured" },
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
    await writeClient.create({
      _type: "comment",
      postId: body.postId,
      name: body.name.trim(),
      message: body.message.trim(),
      approved: false,
      submittedAt: new Date().toISOString(),
    });
    return NextResponse.json({ success: true, pending: true });
  } catch (error) {
    console.error("Unable to save comment", error);
    return NextResponse.json(
      { success: false, error: "Comment could not be submitted" },
      { status: 500 },
    );
  }
}

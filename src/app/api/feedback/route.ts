import { NextResponse } from "next/server";
import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "../../../../sanity/env";

type FeedbackBody = {
  postId?: unknown;
  helpful?: unknown;
  comment?: unknown;
};

export async function POST(request: Request) {
  let body: FeedbackBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  if (
    typeof body.postId !== "string" ||
    body.postId.length === 0 ||
    body.postId.length > 200 ||
    typeof body.helpful !== "boolean"
  ) {
    return NextResponse.json(
      { success: false, error: "Post ID and helpful response are required" },
      { status: 400 },
    );
  }

  if (body.comment !== undefined && typeof body.comment !== "string") {
    return NextResponse.json(
      { success: false, error: "Comment must be text" },
      { status: 400 },
    );
  }

  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!isSanityConfigured || !token) {
    return NextResponse.json(
      { success: false, error: "Feedback storage is not configured" },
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
      _type: "feedback",
      postId: body.postId,
      helpful: body.helpful,
      comment: typeof body.comment === "string" ? body.comment.slice(0, 2000).trim() : undefined,
      submittedAt: new Date().toISOString(),
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Unable to save article feedback", error);
    return NextResponse.json(
      { success: false, error: "Feedback could not be saved" },
      { status: 500 },
    );
  }
}

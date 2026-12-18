import { NextResponse } from "next/server";
import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "../../../../sanity/env";
import { client } from "../../../../sanity/lib/client";

type PollBody = {
  pollId?: unknown;
  optionKey?: unknown;
};

type PollOption = {
  _key: string;
  label: string;
  votes?: number;
};

type PollDocument = {
  _id: string;
  question?: string;
  options?: PollOption[];
};

export async function GET(request: Request) {
  const pollId = new URL(request.url).searchParams.get("pollId");
  if (!pollId || pollId.length > 200) {
    return NextResponse.json(
      { success: false, error: "A valid poll ID is required" },
      { status: 400 },
    );
  }

  if (!isSanityConfigured) {
    return NextResponse.json({ success: true, poll: null });
  }

  try {
    const poll = await client.fetch<PollDocument | null>(
      `*[_type == "poll" && _id == $id][0]{_id,question,options}`,
      { id: pollId },
    );
    return NextResponse.json({ success: true, poll });
  } catch (error) {
    console.error("Unable to load poll", error);
    return NextResponse.json(
      { success: false, error: "Poll could not be loaded" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: PollBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  if (
    typeof body.pollId !== "string" ||
    body.pollId.length === 0 ||
    body.pollId.length > 200 ||
    typeof body.optionKey !== "string" ||
    body.optionKey.length === 0 ||
    body.optionKey.length > 200
  ) {
    return NextResponse.json(
      { success: false, error: "Poll ID and option are required" },
      { status: 400 },
    );
  }

  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!isSanityConfigured || !token) {
    return NextResponse.json(
      { success: false, error: "Poll voting is not configured" },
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
    const poll = await writeClient.getDocument<PollDocument>(body.pollId);
    if (!poll || !Array.isArray(poll.options)) {
      return NextResponse.json({ success: false, error: "Poll not found" }, { status: 404 });
    }

    const optionExists = poll.options.some((option) => option._key === body.optionKey);
    if (!optionExists) {
      return NextResponse.json({ success: false, error: "Poll option not found" }, { status: 400 });
    }

    const updatedOptions = poll.options.map((option) =>
      option._key === body.optionKey
        ? { ...option, votes: (Number.isFinite(option.votes) ? option.votes || 0 : 0) + 1 }
        : option,
    );

    await writeClient.patch(body.pollId).set({ options: updatedOptions }).commit();
    return NextResponse.json({ success: true, options: updatedOptions });
  } catch (error) {
    console.error("Unable to submit poll vote", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit vote" },
      { status: 500 },
    );
  }
}

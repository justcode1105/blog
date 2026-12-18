import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "../../../../../sanity/env";
import { client } from "../../../../../sanity/lib/client";
import {
  decryptPremiumContent,
  encryptPremiumContent,
} from "@/lib/premium-content-crypto";

type PremiumDocument = {
  _type: string;
  encryptedPayload?: string;
};

function isPremiumDocumentId(value: string) {
  return /^(drafts\.)?premium\.[A-Za-z0-9._-]{1,120}$/.test(value);
}

async function isPremiumEditor() {
  const { userId } = await auth();
  if (!userId) return false;

  const clerk = await clerkClient();
  const user = await clerk.users.getUser(userId);
  return user.publicMetadata.role === "admin";
}

export async function GET(request: Request) {
  if (!(await isPremiumEditor())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const documentId = new URL(request.url).searchParams.get("documentId") || "";
  if (!isPremiumDocumentId(documentId)) {
    return NextResponse.json({ error: "Invalid premium content ID" }, { status: 400 });
  }
  if (!isSanityConfigured || !process.env.SANITY_API_READ_TOKEN) {
    return NextResponse.json(
      { error: "Sanity read-only access is not configured" },
      { status: 503 },
    );
  }

  try {
    const document = await client.getDocument<PremiumDocument>(documentId);
    if (document?._type !== "premiumContent") {
      return NextResponse.json({ error: "Premium content not found" }, { status: 404 });
    }

    const content = document.encryptedPayload
      ? decryptPremiumContent(documentId, document.encryptedPayload)
      : "{}";
    return NextResponse.json({ content });
  } catch (error) {
    console.error(
      "Unable to load encrypted Studio content",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Secure content could not be loaded" },
      { status: 502 },
    );
  }
}

export async function PUT(request: Request) {
  if (!(await isPremiumEditor())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 256_000) {
    return NextResponse.json({ error: "Content is too large" }, { status: 413 });
  }

  let payload: { documentId?: unknown; content?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (
    typeof payload.documentId !== "string" ||
    !isPremiumDocumentId(payload.documentId) ||
    typeof payload.content !== "object" ||
    payload.content === null ||
    Array.isArray(payload.content)
  ) {
    return NextResponse.json({ error: "Invalid premium content" }, { status: 400 });
  }

  let serializedContent: string;
  try {
    serializedContent = JSON.stringify(payload.content);
  } catch {
    return NextResponse.json({ error: "Invalid premium content" }, { status: 400 });
  }
  if (serializedContent.length > 200_000) {
    return NextResponse.json({ error: "Content is too large" }, { status: 413 });
  }

  const writeToken = process.env.SANITY_API_WRITE_TOKEN;
  if (!isSanityConfigured || !writeToken || !process.env.SANITY_API_READ_TOKEN) {
    return NextResponse.json(
      { error: "Sanity read/write access is not configured" },
      { status: 503 },
    );
  }

  try {
    const document = await client.getDocument<PremiumDocument>(payload.documentId);
    if (document?._type !== "premiumContent") {
      return NextResponse.json({ error: "Premium content not found" }, { status: 404 });
    }

    const writeClient = createClient({
      projectId,
      dataset,
      apiVersion,
      token: writeToken,
      useCdn: false,
    });
    const encryptedPayload = encryptPremiumContent(
      payload.documentId,
      serializedContent,
    );
    await writeClient
      .patch(payload.documentId)
      .set({ encryptedPayload })
      .commit();

    return NextResponse.json({ saved: true, encryptedPayload });
  } catch (error) {
    console.error(
      "Unable to save encrypted Studio content",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Secure content could not be saved" },
      { status: 502 },
    );
  }
}

import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "../../../../../sanity/env";
import { client } from "../../../../../sanity/lib/client";
import {
  decryptPremiumContent,
  encryptPremiumContent,
} from "@/lib/premium-content-crypto";
import { IMAGE_LICENCES } from "@/lib/image-rights";

const imageLicenceValues: ReadonlySet<string> = new Set(IMAGE_LICENCES);

type PremiumDocument = {
  _type: string;
  encryptedPayload?: string;
};

function isPremiumDocumentId(value: string) {
  return /^(drafts\.)?premium\.[A-Za-z0-9._-]{1,120}$/.test(value);
}

function getBodyImages(content: unknown): Record<string, unknown>[] {
  if (!content || typeof content !== "object" || Array.isArray(content)) return [];
  const body = (content as Record<string, unknown>).body;
  if (!Array.isArray(body)) return [];
  return body.filter(
    (item): item is Record<string, unknown> =>
      Boolean(item) &&
      typeof item === "object" &&
      !Array.isArray(item) &&
      (item as Record<string, unknown>)._type === "image",
  );
}

function imageIdentity(image: Record<string, unknown>) {
  const asset = image.asset;
  const assetId =
    asset && typeof asset === "object"
      ? "_ref" in asset && typeof asset._ref === "string"
        ? asset._ref
        : "_id" in asset && typeof asset._id === "string"
          ? asset._id
          : ""
      : "";
  return typeof image._key === "string"
    ? `${image._key}:${assetId}`
    : assetId
      ? `asset:${assetId}`
      : "";
}

function validateNewImageRights(previous: unknown, next: unknown) {
  const previousImages = new Set(
    getBodyImages(previous).map(imageIdentity).filter(Boolean),
  );
  for (const image of getBodyImages(next)) {
    const identity = imageIdentity(image);
    if (identity && previousImages.has(identity)) continue;

    const licence = image.licence;
    if (
      typeof licence !== "string" ||
      !imageLicenceValues.has(licence)
    ) {
      return "Every new premium-body image needs a licence type.";
    }

    if (licence !== "ownWork") {
      if (typeof image.sourceUrl !== "string" || !image.sourceUrl.trim()) {
        return "Every new image needs a source URL unless its licence is own work.";
      }
      try {
        const source = new URL(image.sourceUrl);
        if (source.protocol !== "http:" && source.protocol !== "https:") {
          return "Image source URLs must use HTTP or HTTPS.";
        }
      } catch {
        return "Enter a valid image source URL.";
      }
    }
  }
  return null;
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

    const previousContent = document.encryptedPayload
      ? JSON.parse(
          decryptPremiumContent(payload.documentId, document.encryptedPayload),
        )
      : {};
    const imageRightsError = validateNewImageRights(
      previousContent,
      payload.content,
    );
    if (imageRightsError) {
      return NextResponse.json({ error: imageRightsError }, { status: 400 });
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

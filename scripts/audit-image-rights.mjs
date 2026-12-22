import { createDecipheriv } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const IMAGE_LICENCES = new Set([
  "ownWork",
  "stock",
  "creativeCommons",
  "pressKit",
  "permissionGranted",
  "unknown",
]);
const PAGE_SIZE = 50;
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-01-01";
const readToken = process.env.SANITY_API_READ_TOKEN;
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.thedevblog.tech";

function requireConfiguration() {
  if (!projectId || projectId === "your-project-id") {
    throw new Error("NEXT_PUBLIC_SANITY_PROJECT_ID is not configured.");
  }
}

async function querySanity(query, parameters = {}) {
  const url = new URL(
    `https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${encodeURIComponent(dataset)}`,
  );
  url.searchParams.set("query", query);
  url.searchParams.set("perspective", "published");
  for (const [key, value] of Object.entries(parameters)) {
    url.searchParams.set(`$${key}`, JSON.stringify(value));
  }

  const headers = readToken
    ? { Authorization: `Bearer ${readToken}` }
    : undefined;
  const response = await fetch(url, { headers });
  if (!response.ok) {
    const details = await response.text();
    throw new Error(
      `Sanity query failed with HTTP ${response.status}: ${details}`,
    );
  }
  const payload = await response.json();
  if (!Array.isArray(payload.result)) {
    throw new Error("Sanity returned an unexpected query response.");
  }
  return payload.result;
}

async function getPublishedPosts() {
  const posts = [];
  let afterId = "";
  const now = new Date().toISOString();

  while (true) {
    const page = await querySanity(
      `*[
        _type == "post" &&
        (!defined(publishedAt) || publishedAt <= $now) &&
        _id > $afterId
      ] | order(_id asc)[0...${PAGE_SIZE}]{
        _id,
        title,
        "slug": slug.current,
        isPremium,
        premiumContentId,
        coverImage{
          _key,
          alt,
          sourceUrl,
          credit,
          licence,
          url,
          asset->{_id, url}
        },
        "bodyImages": body[_type == "image"]{
          _key,
          alt,
          sourceUrl,
          credit,
          licence,
          url,
          asset->{_id, url}
        }
      }`,
      { afterId, now },
    );
    posts.push(...page);
    if (page.length < PAGE_SIZE) break;
    afterId = page.at(-1)._id;
  }

  return posts;
}

function getEncryptionKey() {
  const configuredKey = process.env.SANITY_PREMIUM_ENCRYPTION_KEY;
  if (!configuredKey) {
    throw new Error(
      "SANITY_PREMIUM_ENCRYPTION_KEY is required to audit premium article images.",
    );
  }
  const key = Buffer.from(configuredKey, "base64");
  if (key.length !== 32) {
    throw new Error("SANITY_PREMIUM_ENCRYPTION_KEY must decode to 32 bytes.");
  }
  return key;
}

function decryptPremiumContent(documentId, encryptedContent, key) {
  const [version, encodedIv, encodedTag, encodedCiphertext, extra] =
    encryptedContent.split(".");
  if (
    version !== "v1" ||
    !encodedIv ||
    !encodedTag ||
    !encodedCiphertext ||
    extra
  ) {
    throw new Error(`Premium content ${documentId} has an invalid format.`);
  }

  const decipher = createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(encodedIv, "base64url"),
  );
  decipher.setAAD(Buffer.from(documentId.replace(/^drafts\./, ""), "utf8"));
  decipher.setAuthTag(Buffer.from(encodedTag, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(encodedCiphertext, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

async function getPremiumBodies(posts) {
  const premiumPosts = posts.filter((post) => post.isPremium === true);
  if (!premiumPosts.length) return new Map();

  if (premiumPosts.some((post) => typeof post.premiumContentId !== "string")) {
    throw new Error("A published premium article is missing its content ID.");
  }

  const key = getEncryptionKey();
  const contentById = new Map();
  const contentIds = premiumPosts.map((post) => post.premiumContentId);

  for (let index = 0; index < contentIds.length; index += 10) {
    const ids = contentIds.slice(index, index + 10);
    const documents = await querySanity(
      '*[_type == "premiumContent" && _id in $ids]{_id, encryptedPayload}',
      { ids },
    );
    for (const document of documents) {
      if (typeof document.encryptedPayload !== "string") {
        throw new Error(`Premium content ${document._id} has no encrypted body.`);
      }
      const decoded = decryptPremiumContent(
        document._id,
        document.encryptedPayload,
        key,
      );
      contentById.set(document._id, JSON.parse(decoded));
    }
  }

  for (const contentId of contentIds) {
    if (!contentById.has(contentId)) {
      throw new Error(`Premium content ${contentId} could not be audited.`);
    }
  }
  return contentById;
}

function isHttpUrl(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

function getFlags(image) {
  const flags = [];
  const licence =
    typeof image.licence === "string" ? image.licence.trim() : "";
  const sourceUrl =
    typeof image.sourceUrl === "string" ? image.sourceUrl.trim() : "";

  if (!licence) {
    flags.push("missing_licence", "unknown_licence");
  } else if (licence.toLowerCase() === "unknown" || !IMAGE_LICENCES.has(licence)) {
    flags.push("unknown_licence");
  }

  if (sourceUrl) {
    if (sourceUrl.toLowerCase() === "unknown" || !isHttpUrl(sourceUrl)) {
      flags.push("unknown_source");
    }
  } else if (licence !== "ownWork") {
    flags.push("missing_source", "unknown_source");
  }
  return flags;
}

function getImageUrl(image) {
  if (typeof image.url === "string") return image.url;
  if (
    image.asset &&
    typeof image.asset === "object" &&
    typeof image.asset.url === "string"
  ) {
    return image.asset.url;
  }
  return "";
}

function escapeCsv(value) {
  const text = value == null ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

function csvRow(values) {
  return values.map(escapeCsv).join(",");
}

function makeAuditRow(post, image, location, index) {
  const licence = typeof image.licence === "string" ? image.licence : "";
  const sourceUrl = typeof image.sourceUrl === "string" ? image.sourceUrl : "";
  const credit = typeof image.credit === "string" ? image.credit : "";
  const alt = typeof image.alt === "string" ? image.alt : "";
  const slug = typeof post.slug === "string" ? post.slug : "";

  return [
    post.title,
    slug,
    post._id,
    slug ? `${siteUrl.replace(/\/$/, "")}/blog/${slug}` : "",
    location,
    index,
    getImageUrl(image),
    sourceUrl,
    sourceUrl && isHttpUrl(sourceUrl)
      ? "recorded"
      : licence === "ownWork" && !sourceUrl
        ? "not_required"
        : "unknown",
    credit,
    licence,
    !licence
      ? "missing"
      : licence.toLowerCase() === "unknown" || !IMAGE_LICENCES.has(licence)
        ? "unknown"
        : "recorded",
    alt,
    getFlags(image).join(";"),
  ];
}

export function createCsv(posts, premiumBodies) {
  const rows = [
    [
      "article_title",
      "article_slug",
      "article_id",
      "article_url",
      "image_location",
      "image_index",
      "image_url",
      "source_url",
      "source_status",
      "credit",
      "licence",
      "licence_status",
      "alt_text",
      "flags",
    ].join(","),
  ];

  for (const post of posts) {
    const body =
      post.isPremium === true
        ? premiumBodies.get(post.premiumContentId)?.body
        : post.bodyImages;

    if (post.coverImage && typeof post.coverImage === "object") {
      rows.push(csvRow(makeAuditRow(post, post.coverImage, "cover", 1)));
    }

    if (Array.isArray(body)) {
      let imageIndex = 0;
      for (const block of body) {
        if (!block || block._type !== "image") continue;
        imageIndex += 1;
        rows.push(
          csvRow(makeAuditRow(post, block, "body", imageIndex)),
        );
      }
    }
  }

  return `${rows.join("\n")}\n`;
}

async function run() {
  requireConfiguration();
  const posts = await getPublishedPosts();
  const premiumBodies = await getPremiumBodies(posts);
  process.stdout.write(createCsv(posts, premiumBodies));
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  run().catch((error) => {
    console.error(
      error instanceof Error ? error.message : "Image rights audit failed.",
    );
    process.exitCode = 1;
  });
}

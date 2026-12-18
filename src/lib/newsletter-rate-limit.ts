import "server-only";
import { createHmac } from "node:crypto";
import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "../../sanity/env";
import { client } from "../../sanity/lib/client";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;

type RateLimitDocument = {
  _id: string;
  _rev: string;
  windowStart: number;
  count: number;
};

function isConflict(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error &&
    error.statusCode === 409
  );
}

export async function checkNewsletterRateLimit(address: string) {
  const writeToken = process.env.SANITY_API_WRITE_TOKEN;
  const rateLimitSecret = process.env.NEWSLETTER_SECRET;
  if (
    !isSanityConfigured ||
    !process.env.SANITY_API_READ_TOKEN ||
    !writeToken ||
    !rateLimitSecret
  ) {
    throw new Error("Newsletter rate limit storage is not configured");
  }

  const id = `newsletterRateLimit.${createHmac("sha256", rateLimitSecret)
    .update(address)
    .digest("hex")}`;
  const windowStart = Math.floor(Date.now() / WINDOW_MS) * WINDOW_MS;
  const writeClient = createClient({
    projectId,
    dataset,
    apiVersion,
    token: writeToken,
    useCdn: false,
  });

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const current = await client.fetch<RateLimitDocument | null>(
      `*[_id == $id][0]{_id,_rev,windowStart,count}`,
      { id },
    );

    if (!current) {
      try {
        await writeClient.create({
          _id: id,
          _type: "newsletterRateLimit",
          windowStart,
          count: 1,
        });
        return true;
      } catch (error) {
        if (isConflict(error)) continue;
        throw error;
      }
    }

    if (current.windowStart === windowStart && current.count >= MAX_REQUESTS) {
      return false;
    }

    try {
      await writeClient
        .patch(id)
        .ifRevisionId(current._rev)
        .set(
          current.windowStart === windowStart
            ? { count: current.count + 1 }
            : { windowStart, count: 1 },
        )
        .commit();
      return true;
    } catch (error) {
      if (isConflict(error)) continue;
      throw error;
    }
  }

  throw new Error("Newsletter rate limit update conflicted repeatedly");
}

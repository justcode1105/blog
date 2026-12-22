import type { ImageRights } from "@/lib/image-rights";

export function ImageCredits({
  credit,
  licence,
  sourceUrl,
}: Pick<ImageRights, "credit" | "licence" | "sourceUrl">) {
  let safeSourceUrl = "";
  if (sourceUrl) {
    try {
      const parsedUrl = new URL(sourceUrl);
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        safeSourceUrl = sourceUrl;
      }
    } catch {
      safeSourceUrl = "";
    }
  }

  return (
    <div className="mt-2 text-xs leading-5 text-[#0f172a]/55">
      <span>Credit: {credit?.trim() || "Unknown"}</span>
      <span aria-hidden="true"> · </span>
      {licence === "ownWork" && !safeSourceUrl ? (
        <span>Own work (source not required)</span>
      ) : safeSourceUrl ? (
        <a
          href={safeSourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          Source
        </a>
      ) : (
        <span>Source: Unknown</span>
      )}
    </div>
  );
}

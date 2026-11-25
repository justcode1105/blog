import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";
import { client } from "./client";

const builder = createImageUrlBuilder(client);

export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}

type ImageDimensions = { width: number; height: number };

export function hasImageAsset(
  source: SanityImageSource | undefined,
): source is SanityImageSource {
  if (!source) return false;
  if (typeof source === "string") return source.trim().length > 0;
  if (typeof source !== "object" || !("asset" in source)) return false;

  const asset = source.asset;
  if (!asset || typeof asset !== "object") return false;
  if ("_ref" in asset) return typeof asset._ref === "string" && asset._ref.length > 0;
  if ("_id" in asset) return typeof asset._id === "string" && asset._id.length > 0;
  if ("url" in asset) return typeof asset.url === "string" && asset.url.length > 0;
  return false;
}

function getImageDimensions(source: SanityImageSource): ImageDimensions | undefined {
  if (!hasImageAsset(source) || typeof source === "string") return undefined;
  if (!("asset" in source)) return undefined;
  const asset = source.asset;
  if (!asset || typeof asset !== "object" || !("metadata" in asset)) return undefined;
  const metadata = asset.metadata;
  if (!metadata || typeof metadata !== "object" || !("dimensions" in metadata)) return undefined;
  const dimensions = metadata.dimensions;
  if (
    !dimensions ||
    typeof dimensions !== "object" ||
    !("width" in dimensions) ||
    !("height" in dimensions) ||
    typeof dimensions.width !== "number" ||
    typeof dimensions.height !== "number" ||
    dimensions.width <= 0 ||
    dimensions.height <= 0
  ) {
    return undefined;
  }
  return { width: dimensions.width, height: dimensions.height };
}

export function imageSizeAtMost(
  source: SanityImageSource,
  width: number,
  height: number,
): ImageDimensions {
  const dimensions = getImageDimensions(source);
  if (!dimensions) return { width, height };

  const scale = Math.min(
    1,
    dimensions.width / width,
    dimensions.height / height,
  );
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export function urlForAtMost(
  source: SanityImageSource,
  width: number,
  height: number,
): string {
  if (!hasImageAsset(source)) {
    throw new Error("Cannot generate an image URL without a valid Sanity asset.");
  }
  if (!getImageDimensions(source)) return builder.image(source).url();
  const size = imageSizeAtMost(source, width, height);
  return builder.image(source).width(size.width).height(size.height).fit("crop").url();
}

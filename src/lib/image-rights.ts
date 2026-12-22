export const IMAGE_LICENCES = [
  "ownWork",
  "stock",
  "creativeCommons",
  "pressKit",
  "permissionGranted",
  "unknown",
] as const;

export type ImageLicence = (typeof IMAGE_LICENCES)[number];

export type ImageRights = {
  alt?: string;
  credit?: string;
  licence?: ImageLicence | string;
  sourceUrl?: string;
};

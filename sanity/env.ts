export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-01-01";

export const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

const configuredProjectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;

export const isSanityConfigured =
  Boolean(configuredProjectId) &&
  configuredProjectId !== "your-project-id";

export const projectId = isSanityConfigured
  ? (configuredProjectId as string)
  : "demo1234";

export function hasPremiumAccess(
  metadata: { tier?: unknown; premiumUntil?: unknown } | null | undefined,
  now = Date.now(),
) {
  if (metadata?.tier !== "premium" || typeof metadata.premiumUntil !== "string") {
    return false;
  }

  const premiumUntil = Date.parse(metadata.premiumUntil);
  return Number.isFinite(premiumUntil) && premiumUntil > now;
}

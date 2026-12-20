"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { hasPremiumAccess } from "@/lib/premium";

export function SubscriptionManagementButton() {
  const { isLoaded, user } = useUser();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isLoaded || !hasPremiumAccess(user?.publicMetadata)) return null;

  async function openPortal() {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/dodo/portal", { method: "POST" });
      const result: unknown = await response.json();
      if (!response.ok || typeof result !== "object" || result === null) {
        const message =
          typeof result === "object" && result !== null && "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Subscription management could not be opened.";
        throw new Error(message);
      }

      const portalUrl =
        "portalUrl" in result && typeof result.portalUrl === "string"
          ? result.portalUrl
          : null;
      if (!portalUrl || new URL(portalUrl).protocol !== "https:") {
        throw new Error("The billing provider returned an invalid portal URL.");
      }
      window.location.assign(portalUrl);
    } catch (portalError) {
      setError(
        portalError instanceof Error
          ? portalError.message
          : "Subscription management could not be opened.",
      );
      setIsLoading(false);
    }
  }

  return (
    <div className="mt-5">
      <button
        type="button"
        disabled={isLoading}
        onClick={openPortal}
        className="min-h-11 rounded-full border border-[#0f172a]/20 px-5 py-3 text-sm font-bold transition hover:border-[#2563eb] hover:text-[#2563eb] disabled:cursor-wait disabled:opacity-50"
      >
        {isLoading ? "Opening billing..." : "Manage or cancel subscription"}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

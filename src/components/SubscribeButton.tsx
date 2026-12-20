"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { BillingInterval, PaidPlan } from "@/lib/pricing";

export function SubscribeButton({
  plan,
  planName,
  interval,
  configured,
}: {
  plan: PaidPlan;
  planName: string;
  interval: BillingInterval;
  configured: boolean;
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startCheckout() {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/dodo/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, interval }),
      });
      const result: unknown = await response.json();
      if (response.status === 401) {
        router.push("/sign-up?redirect_url=%2Fpricing");
        return;
      }
      if (!response.ok || typeof result !== "object" || result === null) {
        const message =
          typeof result === "object" && result !== null && "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Checkout could not be started. Please try again.";
        throw new Error(message);
      }

      const checkoutUrl =
        "checkoutUrl" in result && typeof result.checkoutUrl === "string"
          ? result.checkoutUrl
          : null;
      if (!checkoutUrl || new URL(checkoutUrl).protocol !== "https:") {
        throw new Error("The checkout provider returned an invalid URL.");
      }
      window.location.assign(checkoutUrl);
    } catch (checkoutError) {
      setError(
        checkoutError instanceof Error
          ? checkoutError.message
          : "Checkout could not be started. Please try again.",
      );
      setIsLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={!configured || isLoading}
        onClick={startCheckout}
        className="mt-5 flex min-h-12 w-full items-center justify-center rounded-md bg-white px-5 py-3 text-center text-sm font-bold text-[#191919] transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading
          ? "Starting checkout..."
          : configured
            ? `Subscribe to ${planName}`
            : "Checkout not configured"}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-200">
          {error}
        </p>
      )}
    </>
  );
}

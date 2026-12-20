"use client";

import { useSearchParams } from "next/navigation";

export function CheckoutStatusNotice() {
  const checkoutState = useSearchParams().get("checkout");

  if (checkoutState === "complete") {
    return (
      <p
        role="status"
        className="mx-auto mt-8 max-w-3xl rounded-2xl bg-[#eff6ff] p-5 text-center text-sm leading-6"
      >
        We&apos;re confirming your subscription. Access is enabled after Dodo
        Payments confirms your payment; refresh this page in a moment.
      </p>
    );
  }

  if (checkoutState === "cancelled") {
    return (
      <p
        role="status"
        className="mx-auto mt-8 max-w-3xl rounded-2xl bg-[#f1f5f9] p-5 text-center text-sm leading-6"
      >
        Checkout was canceled. No membership access was changed.
      </p>
    );
  }

  return null;
}

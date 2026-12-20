"use client";

import { useState } from "react";
import Link from "next/link";
import { SubscribeButton } from "@/components/SubscribeButton";
import { PRICING, type BillingInterval, type PaidPlan } from "@/lib/pricing";

type CheckoutConfiguration = Record<
  PaidPlan,
  Record<BillingInterval, boolean>
>;

const plans = ["free", "supporter", "premium"] as const;
type MembershipPlan = (typeof plans)[number];

const descriptions: Record<MembershipPlan, string> = {
  free: "For anyone who wants to start reading",
  supporter: "For readers who want to support The DevBlog",
  premium: "For readers who want the complete experience",
};

export function PaidPlanCards({
  checkoutConfigured,
}: {
  checkoutConfigured: CheckoutConfiguration;
}) {
  const [interval, setInterval] = useState<BillingInterval>("month");

  return (
    <section
      aria-label="Paid membership plans"
      className="-mx-6 px-6 pb-12 pt-8 md:-mx-10 md:px-10 md:pb-16"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center">
        <div
          aria-label="Billing period"
          className="flex items-center rounded-full bg-[#d1d1d1] p-1"
          role="group"
        >
          {(["month", "year"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={interval === value}
              onClick={() => setInterval(value)}
              className={`min-w-32 rounded-full px-7 py-3 text-sm font-semibold transition-colors ${
                interval === value
                  ? "bg-[#191919] text-white"
                  : "text-[#191919] hover:bg-black/5"
              }`}
            >
              {value === "month" ? "Monthly" : "Annually"}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-[#0f172a]/75">
          Save{" "}
          <strong className="font-bold">
            {PRICING.yearlyDiscountPercent}%
          </strong>{" "}
          when you subscribe annually
        </p>

        <div className="mt-16 grid w-full max-w-6xl gap-5 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => {
            const card =
              plan === "free"
                ? {
                    kind: "free" as const,
                    name: PRICING.free.name,
                    description: descriptions.free,
                    amountUsd: PRICING.free.amountUsd,
                    billing: PRICING.free.interval,
                    features: PRICING.free.features,
                  }
                : {
                    kind: "paid" as const,
                    plan,
                    name: PRICING[plan].name,
                    description: descriptions[plan],
                    amountUsd:
                      PRICING[plan][
                        interval === "month" ? "monthly" : "yearly"
                      ].amountUsd,
                    billing:
                      interval === "month" ? "Billed monthly" : "Billed annually",
                    features: PRICING[plan].features,
                  };

            return (
              <article
                key={plan}
                className="flex flex-col rounded-2xl bg-[#333333] p-7 text-white shadow-sm sm:p-8"
              >
                <h2 className="text-lg font-bold">{card.name}</h2>
                <p className="text-sm text-white/85">{card.description}</p>

                <p className="mt-4 flex items-start gap-2">
                  <span className="pt-2 text-3xl font-medium">$</span>
                  <span className="text-6xl font-bold leading-none tracking-[-0.05em] sm:text-7xl">
                    {card.amountUsd}
                  </span>
                </p>
                <p className="mt-4 text-sm text-white/90">
                  {card.billing}
                </p>

                {card.kind === "free" ? (
                  <Link
                    href="/sign-up"
                    className="mt-5 flex min-h-12 w-full items-center justify-center rounded-md bg-white px-5 py-3 text-center text-sm font-bold text-[#191919] transition hover:bg-white/90"
                  >
                    Create a free account
                  </Link>
                ) : (
                  <SubscribeButton
                    plan={card.plan}
                    planName={card.name}
                    interval={interval}
                    configured={checkoutConfigured[card.plan][interval]}
                  />
                )}

                <ul className="mt-7 space-y-2.5 text-sm leading-5 text-white/95">
                  {card.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-black text-[#333333]"
                      >
                        ✓
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

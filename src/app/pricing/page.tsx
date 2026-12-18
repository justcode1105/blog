import Link from "next/link";
import { createPublicPageMetadata } from "@/lib/public-page-metadata";
import { formatUsdAmount, PRICING } from "@/lib/pricing";
import { SubscribeButton } from "@/components/SubscribeButton";

export const metadata = createPublicPageMetadata(
  "Pricing",
  "Compare free, Supporter, and Premium memberships for The DevBlog, with monthly and yearly prices in USD.",
  "/pricing",
);

const paidPlans = [
  {
    name: PRICING.supporter.name,
    ...PRICING.supporter.monthly,
    features: PRICING.supporter.features,
  },
  {
    name: PRICING.supporter.name,
    ...PRICING.supporter.yearly,
    features: PRICING.supporter.features,
  },
  {
    name: PRICING.premium.name,
    ...PRICING.premium.monthly,
    features: PRICING.premium.features,
  },
  {
    name: PRICING.premium.name,
    ...PRICING.premium.yearly,
    features: PRICING.premium.features,
  },
];

export default function PricingPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-20 pt-14 md:px-10 md:pt-20">
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2563eb]">
          Membership
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-[-0.055em] md:text-6xl">
          Clear plans. No surprises.
        </h1>
        <p className="mt-5 text-lg leading-7 text-[#0f172a]/65">
          Read for free, support The DevBlog, or get Premium access to member
          articles.
        </p>
      </header>

      <section
        aria-label="Membership plans"
        className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <article className="flex flex-col rounded-3xl border border-[#0f172a]/10 bg-white p-7 shadow-sm">
          <h2 className="text-2xl font-bold tracking-tight">{PRICING.free.name}</h2>
          <p className="mt-4 text-4xl font-bold tracking-[-0.05em]">
            {formatUsdAmount(PRICING.free.amountUsd)}
            <span className="ml-2 text-sm font-semibold tracking-normal text-[#0f172a]/60">
              {PRICING.currency} / {PRICING.free.interval}
            </span>
          </p>
          <ul className="mt-6 flex-1 space-y-3 text-sm leading-6 text-[#0f172a]/75">
            {PRICING.free.features.map((feature) => (
              <li key={feature} className="flex gap-2">
                <span aria-hidden="true" className="font-bold text-[#2563eb]">✓</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/sign-up"
            className="mt-8 flex min-h-12 items-center justify-center rounded-full border border-[#0f172a]/20 px-5 py-3 text-center text-sm font-bold text-[#0f172a] transition hover:border-[#2563eb] hover:text-[#2563eb]"
          >
            Create a free account
          </Link>
        </article>

        {paidPlans.map((plan) => (
          <article
            key={`${plan.name}-${plan.interval}`}
            className="flex flex-col rounded-3xl border border-[#2563eb]/30 bg-white p-7 shadow-sm"
          >
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">
              {plan.name} · {plan.interval === "month" ? "Monthly" : "Yearly"}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight">
              {plan.name}
            </h2>
            <p className="mt-4 text-4xl font-bold tracking-[-0.05em]">
              {formatUsdAmount(plan.amountUsd)}
              <span className="ml-2 text-sm font-semibold tracking-normal text-[#0f172a]/60">
                {PRICING.currency} / {plan.interval}
              </span>
            </p>
            <p className="mt-2 text-sm text-[#0f172a]/60">
              {plan.interval === "year"
                ? `Save ${PRICING.yearlyDiscountPercent}% compared with monthly billing.`
                : "Billed monthly."}
              {" "}TODO: confirm this amount against the live Dodo Payments product.
            </p>
            <ul className="mt-6 flex-1 space-y-3 text-sm leading-6 text-[#0f172a]/75">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <span aria-hidden="true" className="font-bold text-[#2563eb]">✓</span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <SubscribeButton planName={plan.name} />
          </article>
        ))}
      </section>

      <p className="mt-6 text-center text-sm leading-6 text-[#0f172a]/65">
        Pricing source: {PRICING.source} Checkout remains unavailable until
        matching live products are confirmed.
      </p>

      <section className="mt-14 rounded-3xl bg-[#eff6ff] p-7 md:p-9">
        <h2 className="text-2xl font-bold tracking-tight">What you’re buying</h2>
        <p className="mt-3 max-w-3xl leading-7 text-[#0f172a]/75">
          Digital access to premium articles and newsletter content on The
          DevBlog, delivered instantly online. No physical goods.
        </p>
        <p className="mt-3 text-sm leading-6 text-[#0f172a]/65">
          Payments will be processed securely by Dodo Payments when live
          checkout is enabled. The exact Premium and Supporter benefits are
          listed above; items marked TODO need confirmation before subscriptions
          are offered.
        </p>
      </section>

      <section className="mx-auto mt-14 max-w-3xl rounded-3xl border border-[#0f172a]/10 bg-white p-7 text-center">
        <h2 className="text-2xl font-bold tracking-tight">Questions?</h2>
        <p className="mt-3 leading-7 text-[#0f172a]/70">
          Visit the FAQ for billing, memberships, cancellations, and support.
        </p>
        <Link
          href="/faq"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[#0f172a] px-5 py-3 text-sm font-bold text-white"
        >
          Read the FAQ
        </Link>
      </section>
    </main>
  );
}

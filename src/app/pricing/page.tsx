import Link from "next/link";
import { Suspense } from "react";
import { createPublicPageMetadata } from "@/lib/public-page-metadata";
import { PRICING } from "@/lib/pricing";
import { isDodoCheckoutEnabled, isDodoProductConfigured } from "@/lib/dodo";
import { SubscriptionManagementButton } from "@/components/SubscriptionManagementButton";
import { CheckoutStatusNotice } from "@/components/CheckoutStatusNotice";
import { PaidPlanCards } from "@/components/PaidPlanCards";

export const metadata = createPublicPageMetadata(
  "Pricing",
  "Compare free, Supporter, and Premium memberships for The DevBlog, with monthly and yearly prices in USD.",
  "/pricing",
);

export default function PricingPage() {
  const checkoutEnabled = isDodoCheckoutEnabled();
  const checkoutConfigured = {
    supporter: {
      month:
        checkoutEnabled && isDodoProductConfigured("supporter", "month"),
      year: checkoutEnabled && isDodoProductConfigured("supporter", "year"),
    },
    premium: {
      month: checkoutEnabled && isDodoProductConfigured("premium", "month"),
      year: checkoutEnabled && isDodoProductConfigured("premium", "year"),
    },
  };

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-20 pt-14 md:px-10 md:pt-20">
      <header className="mx-auto max-w-3xl text-center">
        <h1 className="text-4xl font-bold tracking-[-0.055em] md:text-6xl">
          Clear plans. No surprises.
        </h1>
        <p className="mt-5 text-lg leading-7 text-[#0f172a]/65">
          Read for free, support The DevBlog, or get Premium access to member
          articles. Both paid plans include premium articles and ad-free reading.
        </p>
      </header>

      <Suspense fallback={null}>
        <CheckoutStatusNotice />
      </Suspense>

      <div className="text-center">
        <SubscriptionManagementButton />
      </div>

      <PaidPlanCards checkoutConfigured={checkoutConfigured} />

      <p className="mt-2 text-center text-sm text-[#0f172a]/70">
        Looking for a free account?{" "}
        <Link
          href="/sign-up"
          className="font-semibold underline underline-offset-2"
        >
          Create one here
        </Link>
        .
      </p>

      <p className="mt-6 text-center text-sm leading-6 text-[#0f172a]/65">
        Pricing source: {PRICING.source} Membership access is granted only
        after Dodo confirms payment.
      </p>

      <section className="mt-14 rounded-3xl bg-[#eff6ff] p-7 md:p-9">
        <h2 className="text-2xl font-bold tracking-tight">What you’re buying</h2>
        <p className="mt-3 max-w-3xl leading-7 text-[#0f172a]/75">
          Digital access to premium articles on The DevBlog, delivered
          instantly online after payment confirmation. No physical goods.
        </p>
        <p className="mt-3 text-sm leading-6 text-[#0f172a]/65">
          Payments are processed securely by Dodo Payments. Active Supporter
          and Premium members receive premium article access and ad-free
          reading; the Dodo customer portal lets members manage or cancel their
          subscription.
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

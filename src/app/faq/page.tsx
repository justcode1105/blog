import Link from "next/link";
import { createPublicPageMetadata } from "@/lib/public-page-metadata";
import { formatUsdAmount, PRICING } from "@/lib/pricing";

export const metadata = createPublicPageMetadata(
  "Frequently Asked Questions",
  "Answers about The DevBlog memberships, pricing, billing, content, and support.",
  "/faq",
);

const questions = [
  {
    question: "What is included in the Free plan?",
    answer: (
      <>
        Free readers can access publicly available articles and sign up for the
        newsletter with email confirmation. See the{" "}
        <Link className="text-[#1d4ed8] underline" href="/pricing">
          pricing page
        </Link>
        .
      </>
    ),
  },
  {
    question: "What is the difference between Supporter and Premium?",
    answer: (
      <>
        Supporter helps support The DevBlog. TODO: confirm any additional
        Supporter benefits. Premium includes access to premium articles.
        Ad-free reading and newsletter extras are not confirmed yet and remain
        marked TODO on the pricing page.
      </>
    ),
  },
  {
    question: "How much do memberships cost?",
    answer: (
      <>
        Supporter is {formatUsdAmount(PRICING.supporter.monthly.amountUsd)} USD
        per month or {formatUsdAmount(PRICING.supporter.yearly.amountUsd)} USD
        per year. Premium is{" "}
        {formatUsdAmount(PRICING.premium.monthly.amountUsd)} USD per month or{" "}
        {formatUsdAmount(PRICING.premium.yearly.amountUsd)} USD per year. Yearly
        billing is {PRICING.yearlyDiscountPercent}% less than paying monthly for
        twelve months. Final prices must match the live Dodo Payments products.
      </>
    ),
  },
  {
    question: "How do I subscribe?",
    answer: (
      <>
        Use a plan button on the{" "}
        <Link className="text-[#1d4ed8] underline" href="/pricing">
          pricing page
        </Link>{" "}
        to create or access a Clerk account. Subscription checkout is not yet
        available while live Dodo Payments products and prices are being
        confirmed.
      </>
    ),
  },
  {
    question: "How are payments handled?",
    answer: (
      <>
        Payments are intended to be processed securely by Dodo Payments when
        live checkout is enabled. No physical goods are sold.
      </>
    ),
  },
  {
    question: "Can I cancel, and are refunds available?",
    answer: (
      <>
        Cancellation and refund terms are still being finalized. Review the{" "}
        <Link className="text-[#1d4ed8] underline" href="/refund-policy">
          Refund and Cancellation Policy
        </Link>
        ; do not purchase until its TODO items are complete.
      </>
    ),
  },
  {
    question: "How do I contact support?",
    answer: (
      <>
        Email{" "}
        <a
          className="text-[#1d4ed8] underline"
          href="mailto:info@thedevblog.tech"
        >
          info@thedevblog.tech
        </a>{" "}
        for billing, account, privacy, or general questions.
      </>
    ),
  },
];

export default function FAQPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 pb-20 pt-14 md:px-10 md:pt-20">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2563eb]">
          The DevBlog
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-[-0.055em] md:text-6xl">
          Frequently asked questions
        </h1>
        <p className="mt-5 text-lg leading-7 text-[#0f172a]/65">
          Membership, billing, content, and support information.
        </p>
      </header>

      <dl className="mt-10 divide-y divide-[#0f172a]/10 rounded-3xl border border-[#0f172a]/10 bg-white px-6 md:px-8">
        {questions.map(({ question, answer }) => (
          <div key={question} className="py-6">
            <dt className="text-lg font-bold">{question}</dt>
            <dd className="mt-2 leading-7 text-[#0f172a]/70">{answer}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}

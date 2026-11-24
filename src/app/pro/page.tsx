import type { Metadata } from "next";
import Link from "next/link";
import { NewsletterForm } from "@/components/NewsletterForm";

export const metadata: Metadata = {
  title: "DevBlog Pro",
  description:
    "Full-depth developer tutorials, build-along guides, stack decisions, starter templates, and real cost breakdowns.",
};

const benefits = [
  {
    title: "Full-depth tutorials",
    text: "Complete setup, working code, tradeoffs, and the pitfalls in the comparisons and guides.",
  },
  {
    title: "Build-along projects",
    text: "Step-by-step Next.js, PWA, FastAPI, and Android builds you can follow and adapt.",
  },
  {
    title: "Stack decision guides",
    text: "Clear answers for databases, CMSs, auth providers, hosting, and when each option makes sense.",
  },
  {
    title: "Starter templates",
    text: "Members-only repositories for auth and paywalls, PWA shells, and ready-to-use blog starters.",
  },
  {
    title: "Real cost breakdowns",
    text: "Pricing at different scales, free-tier limits, and the points where your bill starts to climb.",
  },
  {
    title: "Members-only newsletter",
    text: "A short, regular edition covering the best finds and what is being built next.",
  },
];

export default function ProPage() {
  const checkoutUrl =
    process.env.NEXT_PUBLIC_PRO_CHECKOUT_URL || "mailto:hello@thedevblog.tech?subject=DevBlog%20Pro";

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-20 md:px-10">
      <section className="grid gap-10 py-16 md:grid-cols-[1fr_420px] md:items-center md:py-24">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb]">DevBlog Pro</p>
          <h1 className="mt-4 max-w-3xl text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">
            Learn by building. Choose with confidence.
          </h1>
          <p className="mt-7 max-w-2xl text-xl leading-8 text-[#0f172a]/65">
            Practical tutorials, complete code, real project walkthroughs, and honest stack decisions for developers and indie builders.
          </p>
        </div>
        <div className="rounded-[2rem] border border-[#0f172a]/10 bg-[#eff6ff] p-8">
          <p className="text-sm font-bold text-[#2563eb]">DevBlog Pro membership</p>
          <div className="mt-3 flex items-end gap-2">
            <span className="text-5xl font-bold tracking-[-0.05em]">$8</span>
            <span className="pb-1 text-sm text-[#0f172a]/60">per month</span>
          </div>
          <p className="mt-4 text-sm leading-6 text-[#0f172a]/65">
            Cancel anytime. Includes all Pro articles, build-alongs, starter repos, and the members-only edition.
          </p>
          <a
            href={checkoutUrl}
            className="mt-6 flex h-12 items-center justify-center rounded-full bg-[#0f172a] text-sm font-bold text-white transition hover:bg-[#2563eb]"
          >
            Join DevBlog Pro
          </a>
          <Link href="/newsletter" className="mt-4 block text-center text-sm font-semibold text-[#2563eb]">
            Join the free newsletter instead
          </Link>
        </div>
      </section>

      <section className="border-y border-[#0f172a]/10 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit) => (
            <article key={benefit.title}>
              <h2 className="text-xl font-bold tracking-[-0.03em]">{benefit.title}</h2>
              <p className="mt-3 text-sm leading-7 text-[#0f172a]/65">{benefit.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-8 py-12 md:grid-cols-2 md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb]">Stay close</p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.05em]">Get member updates and new-guide alerts.</h2>
        </div>
        <NewsletterForm />
      </section>
    </main>
  );
}
import type { Metadata } from "next";
import { NewsletterForm } from "@/components/NewsletterForm";

export const metadata: Metadata = {
  title: "Newsletter",
  description: "Get practical developer guides and news by email.",
  alternates: { canonical: "/newsletter" },
};

export default function NewsletterPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 md:px-10 md:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb]">
        The DevBlog newsletter
      </p>
      <h1 className="mt-4 text-4xl font-bold tracking-[-0.05em] md:text-6xl">
        Useful developer news, without the noise.
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-[#0f172a]/65">
        Get practical guides, security updates, and useful tools. We’ll ask you
        to confirm your email before subscribing.
      </p>
      <NewsletterForm />
    </main>
  );
}
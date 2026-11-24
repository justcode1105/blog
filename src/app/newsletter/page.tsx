import type { Metadata } from "next";
import { NewsletterForm } from "@/components/NewsletterForm";

export const metadata: Metadata = {
  title: "Newsletter",
  description: "The weekly The DevBlog newsletter digest.",
};

export default function NewsletterPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-16 md:px-10">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb]">The DevBlog newsletter</p>
      <h1 className="mt-4 text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">
        Useful reads, once a week.
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-[#0f172a]/65">
        Get the free weekly digest covering breaking news, gadget and product roundups, and the latest useful stories.
      </p>
      <div className="mt-10 rounded-[2rem] border border-[#0f172a]/10 bg-[#eff6ff] p-7">
        <NewsletterForm />
      </div>
    </main>
  );
}
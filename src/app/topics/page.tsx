import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Topics",
  description: "Explore topics published by The DevBlog.",
};

export default function TopicsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb]">Topics</p>
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">Explore the journal.</h1>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {["Creativity", "Technology", "Craft", "Developer tools"].map((topic) => (
          <li key={topic}>
            <Link href="/#stories" className="block rounded-2xl border border-[#0f172a]/10 px-5 py-6 text-lg font-bold hover:border-[#2563eb]">
              {topic}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

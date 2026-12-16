"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ArticleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Article page error:", error);
  }, [error]);

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-20 md:px-10">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-[-0.04em]">Something went wrong</h1>
        <p className="mt-4 text-lg text-[#0f172a]/65">
          We couldn&apos;t load this article. Please try again.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <button
            onClick={reset}
            className="rounded-full bg-[#2563eb] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1d4ed8]"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-[#0f172a]/15 px-6 py-3 text-sm font-semibold text-[#0f172a] transition hover:bg-[#0f172a]/5"
          >
            Back to homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
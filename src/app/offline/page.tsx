import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Offline",
  alternates: { canonical: "/offline" },
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl items-center px-6 py-16 text-center">
      <div className="w-full">
        <h1 className="text-3xl font-bold tracking-tight">You&apos;re offline</h1>
        <p className="mt-4 text-slate-600">
          Reconnect to the internet to read The DevBlog.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-[#0f172a] px-5 py-2.5 font-semibold text-white"
        >
          Try the homepage
        </Link>
      </div>
    </main>
  );
}

import Link from "next/link";

export default function NewsletterConfirmedPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 md:px-10 md:py-24">
      <h1 className="text-4xl font-bold tracking-[-0.05em]">
        Thanks for confirming.
      </h1>
      <p className="mt-4 text-lg leading-8 text-[#0f172a]/65">
        Your newsletter subscription is confirmed.
      </p>
      <Link href="/" className="mt-8 inline-flex font-bold text-[#1d4ed8]">
        Return to the homepage
      </Link>
    </main>
  );
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Copyright",
  description:
    "The DevBlog's image sourcing, trademark, and copyright complaint practices.",
  alternates: { canonical: "/copyright" },
};

export default function CopyrightPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <h1 className="text-4xl font-bold tracking-[-0.055em] md:text-6xl">
        Copyright
      </h1>
      <p className="mt-4 text-sm text-[#0f172a]/55">
        Last updated: December 22, 2026
      </p>
      <div className="mt-8 space-y-6 text-lg leading-8 text-[#0f172a]/75">
        <h2 className="text-2xl font-bold tracking-tight text-[#0f172a]">
          Trademarks and logos
        </h2>
        <p>
          The DevBlog name and logo are owned by The DevBlog. Third-party
          names, trademarks, and logos belong to their respective owners. We
          may use them to identify companies, products, and services in our
          reporting; their appearance does not imply sponsorship, affiliation,
          or endorsement by their owners.
        </p>

        <h2 className="text-2xl font-bold tracking-tight text-[#0f172a]">
          Images and sourcing
        </h2>
        <p>
          Images may be our own work, licensed stock, Creative Commons
          material, press-kit material, or used with permission. Where
          available, we identify the source and credit the creator near the
          image. We do not claim a source, credit, or licence that we cannot
          verify.
        </p>

        <h2 className="text-2xl font-bold tracking-tight text-[#0f172a]">
          Copyright complaints
        </h2>
        <p>
          If you believe material on The DevBlog infringes your copyright,
          email{" "}
          <a
            className="text-[#1d4ed8] underline underline-offset-2"
            href="mailto:info@thedevblog.tech"
          >
            info@thedevblog.tech
          </a>{" "}
          with:
        </p>
        <ul className="list-disc space-y-3 pl-6">
          <li>A description of the copyrighted work.</li>
          <li>The URL of the page where the disputed material appears.</li>
          <li>Proof that you own the rights or are authorized to act for the rights holder.</li>
          <li>Your name and contact details so we can follow up.</li>
        </ul>

        <h2 className="text-2xl font-bold tracking-tight text-[#0f172a]">
          How we handle reports
        </h2>
        <p>
          We aim to acknowledge a complaint within 48 hours. We will disable
          the disputed material while we review the report. If the claim is
          valid, we will remove or replace the material.
        </p>
      </div>
    </main>
  );
}

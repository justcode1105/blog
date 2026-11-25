import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Corrections Policy",
  description: "How The DevBlog handles reader feedback and corrects factual errors.",
  alternates: { canonical: "/corrections-policy" },
};

export default function CorrectionsPolicyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <h1 className="text-4xl font-bold tracking-[-0.055em] md:text-6xl">Corrections Policy</h1>
      <div className="mt-8 space-y-6 text-lg leading-8 text-[#0f172a]/75">
        <p>The DevBlog takes accuracy seriously. If you spot a factual error, misleading attribution, broken source, or important missing context, please contact us at <a className="text-[#1d4ed8] underline underline-offset-2" href="mailto:info@thedevblog.tech">info@thedevblog.tech</a> and include the article URL and supporting evidence.</p>
        <p>We review correction requests and update confirmed errors as promptly as possible. Significant corrections are noted at the top of the affected article, dated, and briefly explain what changed. The article&apos;s updated date is also changed. Minor spelling or formatting fixes that do not change meaning may be made without a separate notice.</p>
        <p>We do not remove accurate reporting simply because it is disputed. We will review substantiated concerns, update the article when warranted, and make the nature of significant changes clear to readers.</p>
      </div>
    </main>
  );
}

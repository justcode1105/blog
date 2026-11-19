import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for The DevBlog.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb]">Legal</p>
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">Terms of Service</h1>
      <div className="prose mt-8 max-w-none text-lg text-[#0f172a]/75">
        <p>By accessing or using The DevBlog, you agree to use the site lawfully and respectfully.</p>
        <h2>Content</h2>
        <p>Unless otherwise noted, the site&apos;s articles and original content belong to their respective authors. You may share brief excerpts with proper attribution and a link back to the original page.</p>
        <h2>Availability</h2>
        <p>We may update, suspend, or change the website at any time. The information is provided as-is without a warranty that it is complete, current, or error-free.</p>
        <h2>External links</h2>
        <p>The site may link to third-party websites. We are not responsible for their content or practices.</p>
      </div>
    </main>
  );
}

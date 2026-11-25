import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for The DevBlog.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">Terms of Service</h1>
      <div className="prose mt-8 max-w-none text-lg text-[#0f172a]/75">
        <p>Last updated: November 23, 2026.</p>
        <p>By accessing or using The DevBlog, you agree to use the site lawfully and respectfully.</p>
        <h2>Content</h2>
        <p>Unless otherwise noted, the site&apos;s articles and original content belong to their respective authors. You may share brief excerpts with proper attribution and a link back to the original page.</p>
        <h2>Availability</h2>
        <p>We may update, suspend, or change the website at any time. The information is provided as-is without a warranty that it is complete, current, or error-free.</p>
        <h2>External links</h2>
        <p>The site may link to third-party websites. We are not responsible for their content or practices.</p>
        <h2>Advertising</h2>
        <p>The site may display advertisements from Google AdSense or other advertising partners. Advertisements may be selected based on contextual information or browsing activity as described in our <Link href="/privacy">Privacy Policy</Link>.</p>
        <h2>Contact</h2>
        <p>Questions about these terms can be sent to <a href="mailto:info@thedevblog.tech">info@thedevblog.tech</a>.</p>
      </div>
    </main>
  );
}

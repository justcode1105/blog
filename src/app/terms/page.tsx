import Link from "next/link";
import { createPublicPageMetadata } from "@/lib/public-page-metadata";

export const metadata = createPublicPageMetadata(
  "Terms of Service",
  "Terms for using The DevBlog website and its free and paid digital content.",
  "/terms",
);

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">Terms of Service</h1>
      <div className="prose mt-8 max-w-none text-lg text-[#0f172a]/75">
        <p>Last updated: December 18, 2026.</p>
        <p>
          These terms apply when you visit or use The DevBlog. Please do not
          purchase a paid membership until the marked TODO items below
          have been completed.
        </p>
        <p>By accessing or using The DevBlog, you agree to use the site lawfully and respectfully.</p>
        <h2>Content</h2>
        <p>Unless otherwise noted, the site&apos;s articles and original content belong to their respective authors. You may share brief excerpts with proper attribution and a link back to the original page.</p>
        <h2>Accounts and paid memberships</h2>
        <p>
          Clerk provides account registration and sign-in. The Supporter and
          Premium plans, billing periods, and listed prices appear on our{" "}
          <Link href="/pricing">Pricing page</Link>.           Both paid plans include premium articles and ad-free reading. Dodo
          Payments will process subscription payments when checkout is enabled.
        </p>
        <p>
          TODO: Confirm live product configuration, account responsibilities,
          subscription renewal terms, cancellation method, and when access ends
          after cancellation.
        </p>
        <h2>Refunds</h2>
        <p>
          Refund and cancellation terms are published in our{" "}
          <Link href="/refund-policy">Refund and Cancellation Policy</Link>.
          Those terms are not final until their marked TODO items are completed.
        </p>
        <h2>Availability</h2>
        <p>We may update, suspend, or change the website at any time. The information is provided as-is without a warranty that it is complete, current, or error-free.</p>
        <h2>External links</h2>
        <p>The site may link to third-party websites. We are not responsible for their content or practices.</p>
        <h2>Advertising</h2>
        <p>The site may display advertisements from Google AdSense or other advertising partners to free readers. AdSense and Google Tag Manager scripts are not loaded for signed-in Supporter or Premium members with an active paid period. Advertising may be selected based on contextual information or browsing activity as described in our <Link href="/privacy">Privacy Policy</Link>.</p>
        <h2>Terms to confirm</h2>
        <p>
          TODO: Have these terms reviewed and confirm the operator&apos;s legal
          name, governing law, dispute process, liability terms, and any
          consumer-rights notices required for the markets served.
        </p>
        <h2>Contact</h2>
        <p>Questions about these terms can be sent to <a href="mailto:info@thedevblog.tech">info@thedevblog.tech</a>.</p>
      </div>
    </main>
  );
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for The DevBlog.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#648c2d]">Legal</p>
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">Privacy Policy</h1>
      <div className="prose mt-8 max-w-none text-lg text-[#17211b]/75">
        <p>This Privacy Policy explains how The DevBlog handles information when you visit this website.</p>
        <h2>Information and cookies</h2>
        <p>We may use cookies and similar technologies to operate the site, understand usage, and improve the reading experience. We may also use analytics and advertising services that collect information through cookies or similar technologies.</p>
        <h2>Google AdSense</h2>
        <p>
          Google and its partners may use cookies to serve advertisements based on users&apos; prior visits to this website or other websites.
          Google&apos;s use of advertising cookies enables it and its partners to serve ads based on browsing information.
          Users may manage personalized advertising through Google Ads Settings or opt out of third-party vendor cookies through{" "}
          <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer">www.aboutads.info</a>.
        </p>
        <h2>Sanity</h2>
        <p>We use Sanity to store and deliver published content. Content delivery may involve processing limited technical information necessary to serve the site.</p>
        <h2>Feedback and polls</h2>
        <p>Article feedback and poll votes are submitted to Sanity for aggregation. A poll vote may also be remembered in your browser&apos;s local storage so the same browser cannot submit a repeated vote through this interface.</p>
        <h2>Contact</h2>
        <p>
          For privacy questions, contact the site maintainer through{" "}
          <a href="https://github.com/justcode1105" target="_blank" rel="noopener noreferrer">GitHub</a>.
        </p>
      </div>
    </main>
  );
}

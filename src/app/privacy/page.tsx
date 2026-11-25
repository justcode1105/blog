import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for The DevBlog.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">Privacy Policy</h1>
      <div className="prose mt-8 max-w-none text-lg text-[#0f172a]/75">
        <p>Last updated: November 23, 2026.</p>
        <p>This Privacy Policy explains how The DevBlog handles information when you visit this website. The DevBlog is operated by the site maintainer and can be reached at <a href="mailto:info@thedevblog.tech">info@thedevblog.tech</a>.</p>
        <h2>Information we collect</h2>
        <p>We may receive technical information such as your IP address, browser type, device information, referring URL, and pages viewed. If you send feedback, comments, or other messages, we receive the information you choose to provide. We do not sell personal information.</p>
        <h2>Cookies and similar technologies</h2>
        <p>We may use cookies, local storage, and similar technologies for core site functionality, analytics, advertising, and to remember preferences. You can manage or delete cookies through your browser settings. Blocking cookies may affect some features.</p>
        <h2>Google AdSense</h2>
        <p>
          We may use Google AdSense to display advertisements. Google and its partners may use cookies or similar technologies to serve and measure ads, including ads based on a user&apos;s prior visits to this website or other websites. Google may use information collected from this site for advertising and personalization as described in its policies.
          Learn more in{" "}
          <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">Google&apos;s advertising policies</a>
          {" "}and manage personalized advertising through{" "}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>.
        </p>
        <h2>Sanity</h2>
        <p>We use Sanity to store and deliver published content. Content delivery may involve processing limited technical information necessary to serve the site.</p>
        <h2>Feedback and polls</h2>
        <p>Article feedback and poll votes are submitted to Sanity for aggregation. A poll vote may also be remembered in your browser&apos;s local storage so the same browser cannot submit a repeated vote through this interface.</p>
        <h2>Google subscriptions</h2>
        <p>Google Reader Revenue Manager may provide subscription features on this site. If you use those features, Google processes your information under <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google&apos;s Privacy Policy</a>.</p>
        <h2>Data retention and your choices</h2>
        <p>We retain information only for as long as needed for the purposes described above, unless a longer period is required by law. You may contact us to ask questions about information submitted through the site or to request correction or deletion where applicable.</p>
        <h2>Contact</h2>
        <p>
          For privacy questions, email{" "}
          <a href="mailto:info@thedevblog.tech">info@thedevblog.tech</a>.
        </p>
      </div>
    </main>
  );
}

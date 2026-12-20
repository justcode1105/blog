import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Cookie Policy for The DevBlog.",
  alternates: { canonical: "/cookie-policy" },
};

export default function CookiePolicyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">Cookie Policy</h1>
      <div className="prose mt-8 max-w-none text-lg text-[#0f172a]/75">
        <p>Last updated: November 23, 2026.</p>
        <p>This page describes how cookies may be used on The DevBlog.</p>
        <h2>Essential cookies</h2>
        <p>Essential cookies may be used for core website operation, security, and to provide features you request.</p>
        <h2>Advertising and analytics cookies</h2>
        <p>Google AdSense and other advertising partners may use cookies or similar technologies to deliver, measure, and personalize advertisements for free readers. AdSense and Google Tag Manager scripts are not loaded for signed-in Supporter or Premium members with an active paid period. Analytics services may use similar technologies to help us understand site usage. These services may process technical information such as your browser, device, approximate location, and interactions with the site.</p>
        <h2>Managing cookies</h2>
        <p>
          You can manage or delete cookies in your browser settings. Blocking some cookies may affect website functionality.
          For more information about Google&apos;s advertising cookies and controls, visit{" "}
          <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">Google&apos;s advertising policies</a>.
        </p>
        <h2>Contact</h2>
        <p>Questions about this policy can be sent to <a href="mailto:info@thedevblog.tech">info@thedevblog.tech</a>.</p>
      </div>
    </main>
  );
}

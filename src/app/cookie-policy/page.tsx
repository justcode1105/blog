import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Cookie Policy for The DevBlog.",
};

export default function CookiePolicyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb]">Legal</p>
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">Cookie Policy</h1>
      <div className="prose mt-8 max-w-none text-lg text-[#0f172a]/75">
        <p>This page describes how cookies may be used on The DevBlog.</p>
        <h2>Essential cookies</h2>
        <p>Essential cookies may be used for core website operation, security, and to provide features you request.</p>
        <h2>Advertising and analytics cookies</h2>
        <p>Google and third-party advertising partners may use cookies to deliver and measure advertisements, and to show ads based on a user&apos;s visits to this and other websites. Your browser settings or Google&apos;s privacy controls can help you limit or disable these cookies.</p>
        <h2>Managing cookies</h2>
        <p>
          You can manage or delete cookies in your browser settings. Blocking some cookies may affect website functionality.
          For more information about Google&apos;s advertising cookies, visit{" "}
          <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">Google&apos;s advertising policies</a>.
        </p>
      </div>
    </main>
  );
}

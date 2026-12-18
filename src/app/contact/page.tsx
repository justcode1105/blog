import { createPublicPageMetadata } from "@/lib/public-page-metadata";

export const metadata = createPublicPageMetadata(
  "Contact",
  "Contact The DevBlog for support, billing, privacy, feedback, and corrections.",
  "/contact",
);

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">Contact The DevBlog</h1>
      <p className="mt-8 text-lg leading-8 text-[#0f172a]/75">
        For support, billing questions, privacy requests, feedback, or
        corrections, email the site maintainer.
      </p>
      <a href="mailto:info@thedevblog.tech" className="mt-8 inline-flex min-h-12 items-center rounded-full bg-[#0f172a] px-5 py-3 text-sm font-bold text-white">
        info@thedevblog.tech
      </a>
    </main>
  );
}

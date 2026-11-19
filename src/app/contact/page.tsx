import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact The DevBlog.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#648c2d]">Contact</p>
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">Get in touch.</h1>
      <p className="mt-8 text-lg leading-8 text-[#17211b]/75">
        For feedback, corrections, or collaboration inquiries, contact the site maintainer on GitHub.
      </p>
      <a href="https://github.com/justcode1105" target="_blank" rel="noopener noreferrer" className="mt-8 inline-block rounded-full bg-[#17211b] px-5 py-3 text-sm font-bold text-white">
        Visit GitHub
      </a>
    </main>
  );
}

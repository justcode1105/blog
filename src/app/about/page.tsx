import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "About The DevBlog and the ideas behind it.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#648c2d]">About</p>
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">The DevBlog.</h1>
      <div className="mt-8 space-y-6 text-lg leading-8 text-[#17211b]/75">
        <p>The DevBlog is an independent journal about creativity, craft, technology, and the thoughtfully ordinary details that shape how we work and build.</p>
        <p>The articles here favor useful perspectives over noise: practical ways to think, create, learn, and make lasting things with modern tools.</p>
      </div>
    </main>
  );
}

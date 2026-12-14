import type { Metadata } from "next";
import Link from "next/link";
import { DEV_BLOG_AUTHOR } from "@/lib/editorial";

export const metadata: Metadata = {
  title: "About",
  description: "The DevBlog covers security, cloud, AI, and developer tools with practical explainers for people who build with technology.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">About The DevBlog</h1>
      <div className="mt-8 space-y-8 text-lg leading-8 text-[#0f172a]/75">
        <p>The DevBlog is an independent technology news and explainer site for people who build with technology. Our priority is cybersecurity, cloud and DevOps, AI, and developer tools; we also cover wider tech business and consumer technology when it matters to builders.</p>

        <section>
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-[#0f172a]">What we do</h2>
          <p>We write for developers, students, and curious readers who want to know what a headline means in practice: what changed, what is confirmed, what is still unknown, and what to do about it. Alongside news, we publish hands-on tutorials with working code.</p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-[#0f172a]">Who runs it</h2>
          <p>The DevBlog is written and edited by {DEV_BLOG_AUTHOR.name}, a full-stack developer who builds web and mobile apps with React, Node.js, Python, and Android. Read more on the <Link className="text-[#1d4ed8] underline underline-offset-2" href={DEV_BLOG_AUTHOR.slug}>author page</Link>.</p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-[#0f172a]">How we work</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>We link to primary sources, such as company announcements, filings, and official advisories, wherever they exist.</li>
            <li>We separate confirmed facts from claims and analysis, and say when something is unverified.</li>
            <li>We correct mistakes openly. Read our <Link className="text-[#1d4ed8] underline underline-offset-2" href="/editorial-policy">editorial policy</Link> and <Link className="text-[#1d4ed8] underline underline-offset-2" href="/corrections-policy">corrections policy</Link>.</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-[#0f172a]">How we are funded</h2>
          <p>The DevBlog is supported by third-party advertising. Ads do not influence what we cover or how we cover it. Subscription features may also be offered through Google Reader Revenue Manager.</p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-[#0f172a]">Contact</h2>
          <p>General enquiries, corrections, and tips: <a className="text-[#1d4ed8] underline underline-offset-2" href="mailto:info@thedevblog.tech">info@thedevblog.tech</a>.</p>
        </section>
      </div>
    </main>
  );
}

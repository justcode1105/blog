import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Editorial Policy",
  description: "How The DevBlog reports, sources, reviews, and updates its technology coverage.",
  alternates: { canonical: "/editorial-policy" },
};

export default function EditorialPolicyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <h1 className="text-4xl font-bold tracking-[-0.055em] md:text-6xl">Editorial Policy</h1>
      <p className="mt-4 text-sm text-[#0f172a]/55">Last updated: November 25, 2026</p>
      <div className="mt-8 space-y-6 text-lg leading-8 text-[#0f172a]/75">
        <p>This page explains the standards we hold ourselves to and how readers can hold us to them.</p>

        <h2 className="text-2xl font-bold tracking-tight text-[#0f172a]">Accuracy and sourcing</h2>
        <ul className="list-disc space-y-3 pl-6">
          <li>We link to original sources—such as company announcements, regulatory filings, official advisories, research papers, and product documentation—whenever they exist.</li>
          <li>When we rely on another news report, we name the publication and link to it.</li>
          <li>We say plainly when details are unconfirmed, disputed, or claimed by only one party.</li>
          <li>Quotes are brief, attributed, and linked to their source. We do not copy articles from other publications.</li>
        </ul>

        <h2 className="text-2xl font-bold tracking-tight text-[#0f172a]">Fact versus analysis</h2>
        <p>We distinguish reporting from opinion and analysis. We identify analysis as such and avoid presenting speculation as fact.</p>

        <h2 className="text-2xl font-bold tracking-tight text-[#0f172a]">Updates and corrections</h2>
        <p>We correct confirmed errors promptly. Significant corrections are noted at the top of the article with the date and what changed; minor spelling or formatting fixes may be made without a note. Articles show their publication date and an updated date when revised. To report an error, email <a className="text-[#1d4ed8] underline underline-offset-2" href="mailto:info@thedevblog.tech">info@thedevblog.tech</a>. See our <Link className="text-[#1d4ed8] underline underline-offset-2" href="/corrections-policy">corrections policy</Link>.</p>

        <h2 className="text-2xl font-bold tracking-tight text-[#0f172a]">Use of AI tools</h2>
        <p>We use AI tools to help with research, outlining, and drafting. Every article is reviewed, fact-checked against its sources, and edited by a human before publication. We are responsible for everything we publish.</p>

        <h2 className="text-2xl font-bold tracking-tight text-[#0f172a]">Independence and advertising</h2>
        <p>The DevBlog is supported by third-party advertising. Ads do not influence our coverage. We do not accept payment to publish positive coverage or to change an article.</p>

        <h2 className="text-2xl font-bold tracking-tight text-[#0f172a]">Sponsored content and affiliate links</h2>
        <p>We do not currently publish sponsored content or use affiliate links. If that changes, sponsored posts and affiliate links will be clearly labeled where readers encounter them.</p>

        <h2 className="text-2xl font-bold tracking-tight text-[#0f172a]">Reader comments</h2>
        <p>Comments are moderated before publication. We remove spam, personal attacks, unlawful content, and off-topic comments. Comment text is displayed as plain text; URLs are not clickable and are not endorsements by The DevBlog.</p>

        <h2 className="text-2xl font-bold tracking-tight text-[#0f172a]">Contact</h2>
        <p>Tips, corrections, and questions: <a className="text-[#1d4ed8] underline underline-offset-2" href="mailto:info@thedevblog.tech">info@thedevblog.tech</a>. We aim to respond as promptly as possible.</p>
      </div>
    </main>
  );
}

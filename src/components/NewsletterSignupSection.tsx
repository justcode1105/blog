"use client";

import { useEffect, useState } from "react";
import { NewsletterForm } from "./NewsletterForm";

const NEWSLETTER_SUBSCRIBED_EVENT = "thedevblog:newsletter-subscribed";
const NEWSLETTER_SUBSCRIBED_KEY = "thedevblog_newsletter_subscribed";

export function NewsletterSignupSection() {
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const syncSubscriptionState = () => {
      setSubscribed(window.localStorage.getItem(NEWSLETTER_SUBSCRIBED_KEY) === "true");
    };

    syncSubscriptionState();
    window.addEventListener(NEWSLETTER_SUBSCRIBED_EVENT, syncSubscriptionState);
    return () => window.removeEventListener(NEWSLETTER_SUBSCRIBED_EVENT, syncSubscriptionState);
  }, []);

  if (subscribed) return null;

  return (
    <section className="border-y border-[#0f172a]/10 bg-[#eff6ff]">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-12 md:grid-cols-[1fr_420px] md:items-end md:px-10">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb]">The DevBlog newsletter</p>
          <h2 className="text-3xl font-bold tracking-[-0.05em] md:text-4xl">A useful read, delivered occasionally.</h2>
          <p className="mt-3 max-w-xl text-base leading-7 text-[#0f172a]/65">
            New articles, practical ideas, and thoughtful stories without the noise.
          </p>
        </div>
        <NewsletterForm />
      </div>
    </section>
  );
}

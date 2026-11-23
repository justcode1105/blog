"use client";

import { useEffect, useState } from "react";
import { NewsletterForm } from "./NewsletterForm";

const NEWSLETTER_SUBSCRIBED_EVENT = "thedevblog:newsletter-subscribed";
const NEWSLETTER_SUBSCRIBED_KEY = "thedevblog_newsletter_subscribed";

export function FooterNewsletter() {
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
    <div className="sm:col-span-2 md:col-span-3 lg:col-span-1">
      <h2 className="text-sm font-bold uppercase tracking-[0.16em]">Newsletter</h2>
      <p className="mt-4 text-sm leading-6 text-[#0f172a]/60">
        Get useful articles and new stories by email.
      </p>
      <NewsletterForm compact />
    </div>
  );
}

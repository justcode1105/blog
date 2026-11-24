"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

type FormStatus = "idle" | "submitting" | "success" | "error";

const NEWSLETTER_SUBSCRIBED_EVENT = "thedevblog:newsletter-subscribed";
const NEWSLETTER_SUBSCRIBED_KEY = "thedevblog_newsletter_subscribed";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const syncSubscriptionState = () => {
      setSubscribed(window.localStorage.getItem(NEWSLETTER_SUBSCRIBED_KEY) === "true");
    };

    syncSubscriptionState();
    window.addEventListener(NEWSLETTER_SUBSCRIBED_EVENT, syncSubscriptionState);
    return () => window.removeEventListener(NEWSLETTER_SUBSCRIBED_EVENT, syncSubscriptionState);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!consent) {
      setStatus("error");
      setMessage("Please confirm that you want to receive newsletter emails.");
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent }),
      });
      const result = (await response.json()) as { success?: boolean; error?: string };

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Could not subscribe. Please try again.");
      }

      setEmail("");
      setConsent(false);
      setStatus("success");
      setMessage("You’re subscribed. Welcome to The DevBlog.");
      window.localStorage.setItem(NEWSLETTER_SUBSCRIBED_KEY, "true");
      setSubscribed(true);
      window.dispatchEvent(new Event(NEWSLETTER_SUBSCRIBED_EVENT));
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Could not subscribe. Please try again.");
    }
  }

  if (subscribed) return null;

  return (
    <form onSubmit={handleSubmit} className={compact ? "mt-4" : "mt-6"}>
      <label htmlFor={compact ? "footer-newsletter-email" : "newsletter-email"} className="sr-only">
        Email address
      </label>
      <div className="flex">
        <input
          id={compact ? "footer-newsletter-email" : "newsletter-email"}
          type="email"
          name="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          autoComplete="email"
          maxLength={254}
          placeholder="you@example.com"
          className="h-11 min-w-0 flex-1 border border-r-0 border-[#0f172a]/20 bg-white px-3 text-sm text-[#0f172a] outline-none focus:border-[#2563eb]"
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          className="h-11 border border-[#0f172a] bg-[#0f172a] px-4 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60"
        >
          {status === "submitting" ? "Joining..." : "Subscribe"}
        </button>
      </div>

      <label className="mt-3 flex items-start gap-2 text-xs leading-5 text-[#0f172a]/60">
        <input
          type="checkbox"
          name="consent"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          className="mt-0.5 h-4 w-4 border-[#0f172a]/30 accent-[#2563eb]"
        />
        <span>
          I agree to receive occasional newsletter emails.{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-[#0f172a]">
            Privacy Policy
          </Link>
        </span>
      </label>

      {message && (
        <p
          role={status === "error" ? "alert" : "status"}
          className={`mt-3 text-sm ${status === "success" ? "text-green-700" : "text-red-700"}`}
        >
          {message}
        </p>
      )}
    </form>
  );
}

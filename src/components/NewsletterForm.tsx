"use client";

import { useState } from "react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus("");

    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          companyWebsite: formData.get("companyWebsite"),
        }),
      });
      const result = (await response.json()) as { message?: string; error?: string };
      setStatus(
        response.ok
          ? result.message || "Check your inbox to confirm your subscription."
          : result.error || "Newsletter signup is temporarily unavailable.",
      );
      if (response.ok) setEmail("");
    } catch {
      setStatus("Newsletter signup is temporarily unavailable.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 w-full max-w-xl">
      <label htmlFor="newsletter-email" className="text-sm font-bold">
        Email address
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="min-h-12 flex-1 rounded-xl border border-[#0f172a]/20 bg-white px-4 text-base"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-12 rounded-xl bg-[#0f172a] px-6 font-bold text-white disabled:opacity-60"
        >
          {isSubmitting ? "Submitting..." : "Subscribe"}
        </button>
      </div>
      <div
        aria-hidden="true"
        className="absolute -left-[10000px] h-px w-px overflow-hidden"
      >
        <label htmlFor="newsletter-company">Leave this field empty</label>
        <input
          id="newsletter-company"
          name="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <p className="mt-3 text-sm text-[#0f172a]/65" aria-live="polite">
        {status || "You’ll receive an email with a link to confirm your subscription."}
      </p>
    </form>
  );
}

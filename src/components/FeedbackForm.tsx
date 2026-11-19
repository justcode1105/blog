"use client";

import { FormEvent, useState } from "react";

export function FeedbackForm({ postId }: { postId: string }) {
  const [helpful, setHelpful] = useState<boolean | null>(null);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (helpful === null) return;

    setStatus("submitting");
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, helpful, comment: comment.trim() }),
      });
      if (!response.ok) throw new Error("Feedback could not be submitted");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <section className="mx-auto mt-12 max-w-2xl rounded-[1.5rem] border border-[#0f172a]/10 bg-white/50 p-6 text-center">
        <p className="font-bold">Thank you for your feedback.</p>
      </section>
    );
  }

  return (
    <section className="mx-auto mt-12 max-w-2xl rounded-[1.5rem] border border-[#0f172a]/10 bg-white/50 p-6">
      <p className="font-bold">Was this article helpful?</p>
      <form onSubmit={submit} className="mt-4">
        <div className="flex gap-2">
          <button
            type="button"
            aria-pressed={helpful === true}
            onClick={() => setHelpful(true)}
            className={`rounded-full border px-4 py-2 text-sm font-bold transition ${helpful === true ? "border-[#2563eb] bg-[#bfdbfe]" : "border-[#0f172a]/15 hover:border-[#0f172a]"}`}
          >
            Yes
          </button>
          <button
            type="button"
            aria-pressed={helpful === false}
            onClick={() => setHelpful(false)}
            className={`rounded-full border px-4 py-2 text-sm font-bold transition ${helpful === false ? "border-[#2563eb] bg-[#bfdbfe]" : "border-[#0f172a]/15 hover:border-[#0f172a]"}`}
          >
            No
          </button>
        </div>
        {helpful === false && (
          <label className="mt-5 block text-sm font-semibold">
            What could be better?
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              maxLength={2000}
              rows={4}
              className="mt-2 w-full resize-y rounded-xl border border-[#0f172a]/15 bg-[#f8fafc] px-4 py-3 font-normal outline-none focus:border-[#2563eb]"
            />
          </label>
        )}
        {helpful !== null && (
          <button
            type="submit"
            disabled={status === "submitting"}
            className="mt-5 rounded-full bg-[#0f172a] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50"
          >
            {status === "submitting" ? "Sending..." : "Send feedback"}
          </button>
        )}
        {status === "error" && (
          <p className="mt-3 text-sm text-red-700">Feedback could not be sent. Please try again later.</p>
        )}
      </form>
    </section>
  );
}

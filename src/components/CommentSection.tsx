"use client";

import { FormEvent, useEffect, useState } from "react";

type Comment = {
  _id: string;
  name: string;
  message: string;
  submittedAt: string;
};

export function CommentSection({ postId }: { postId: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [loadError, setLoadError] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "submitting" | "success" | "error">("loading");

  useEffect(() => {
    let active = true;
    fetch(`/api/comments?postId=${encodeURIComponent(postId)}`)
      .then(async (response) => {
        const data = (await response.json()) as { comments?: Comment[]; error?: string };
        if (!response.ok) throw new Error(data.error || "Comments could not be loaded.");
        if (active) {
          setComments(data.comments || []);
          setStatus("idle");
        }
      })
      .catch((error) => {
        if (active) {
          setStatus("error");
          setLoadError(error instanceof Error ? error.message : "Comments could not be loaded.");
        }
      });
    return () => {
      active = false;
    };
  }, [postId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setLoadError("");
    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, name: name.trim(), message: message.trim(), website }),
      });
      const data = (await response.json()) as { success?: boolean; error?: string };
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Comment could not be submitted.");
      }
      setName("");
      setMessage("");
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setLoadError(error instanceof Error ? error.message : "Comment could not be submitted.");
    }
  }

  return (
    <section className="mx-auto mt-12 max-w-2xl border-t border-[#0f172a]/10 pt-10">
      <h2 className="text-2xl font-bold tracking-tight">Comments</h2>
      <p className="mt-2 text-sm leading-6 text-[#0f172a]/60">
        Comments are reviewed before they appear. Links are displayed as plain text and are not clickable.
      </p>

      {comments.length > 0 && (
        <div className="mt-6 space-y-4">
          {comments.map((comment) => (
            <article key={comment._id} className="rounded-[1.25rem] border border-[#0f172a]/10 bg-white/50 p-5">
              <div className="flex items-center justify-between gap-4">
                <p className="font-bold">{comment.name}</p>
                <time className="text-xs text-[#0f172a]/45" dateTime={comment.submittedAt}>
                  {new Date(comment.submittedAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </time>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#0f172a]/75">{comment.message}</p>
            </article>
          ))}
        </div>
      )}

      {status === "loading" && (
        <div className="mt-6 h-24 animate-pulse rounded-[1.25rem] bg-[#dbeafe]/60" />
      )}

      {status === "success" ? (
        <p className="mt-6 rounded-[1.25rem] border border-[#0f172a]/10 bg-[#dbeafe]/40 p-5 text-sm font-semibold">
          Thanks! Your comment has been submitted and is waiting for approval.
        </p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold">
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={2}
              maxLength={80}
              required
              autoComplete="name"
              className="mt-2 w-full rounded-xl border border-[#0f172a]/15 bg-[#f8fafc] px-4 py-3 font-normal outline-none focus:border-[#2563eb]"
            />
          </label>
          <label className="block text-sm font-semibold">
            Comment
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              minLength={2}
              maxLength={2000}
              required
              rows={5}
              className="mt-2 w-full resize-y rounded-xl border border-[#0f172a]/15 bg-[#f8fafc] px-4 py-3 font-normal outline-none focus:border-[#2563eb]"
            />
          </label>
          <div className="hidden" aria-hidden="true">
            <label>
              Website
              <input
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={status === "submitting"}
            className="rounded-full bg-[#0f172a] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50"
          >
            {status === "submitting" ? "Submitting..." : "Post comment"}
          </button>
          {status === "error" && loadError && (
            <p className="text-sm text-red-700">{loadError}</p>
          )}
        </form>
      )}
    </section>
  );
}

"use client";

import { useState } from "react";

export function NativeShareButton({
  url,
  title,
  text,
}: {
  url: string;
  title: string;
  text: string;
}) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  async function copyToClipboard(value: string) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return;
    }

    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copiedSuccessfully = document.execCommand("copy");
    document.body.removeChild(textarea);

    if (!copiedSuccessfully) {
      throw new Error("Copy is not supported");
    }
  }

  async function shareArticle() {
    const shareData = {
      title,
      text: text.length > 160 ? text.slice(0, 157).trimEnd() + "..." : text,
      url,
    };

    try {
      setFailed(false);
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      await copyToClipboard(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      try {
        await copyToClipboard(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      } catch {
        setFailed(true);
        window.setTimeout(() => setFailed(false), 1600);
      }
    }
  }

  return (
    <button
      type="button"
      onClick={shareArticle}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#0f172a]/15 text-[#0f172a]/70 transition hover:border-[#0f172a] hover:bg-[#0f172a] hover:text-white"
      aria-label={copied ? "Article link copied" : failed ? "Unable to share" : "Share article"}
      title={copied ? "Copied" : failed ? "Unable to share" : "Share"}
    >
      {copied ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="h-5 w-5">
          <path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="h-5 w-5">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.59 10.51 6.83-3.94M8.59 13.49l6.83 3.94" />
        </svg>
      )}
    </button>
  );
}

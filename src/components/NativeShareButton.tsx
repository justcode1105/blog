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

  async function shareArticle() {
    const shareData = {
      title,
      text,
      url,
    };

    if (navigator.share) {
      await navigator.share(shareData);
      return;
    }

    await navigator.clipboard.writeText(`${title}\n\n${text}\n\n${url}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button
      type="button"
      onClick={shareArticle}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#17211b]/15 text-[#17211b]/70 transition hover:border-[#17211b] hover:bg-[#17211b] hover:text-white"
      aria-label={copied ? "Article link copied" : "Share article"}
      title={copied ? "Copied" : "Share"}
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

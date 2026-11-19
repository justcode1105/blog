"use client";

import { FacebookIcon, LinkedInIcon, WhatsAppIcon, XIcon } from "./SocialIcons";

export function ShareButtons({
  url,
  title,
  excerpt,
  content,
}: {
  url: string;
  title: string;
  excerpt?: string;
  content: string;
}) {
  const iconClass =
    "flex h-11 w-11 items-center justify-center rounded-full border border-[#17211b]/15 text-sm font-bold transition hover:border-[#17211b] hover:bg-[#17211b] hover:text-white";
  const encodedUrl = encodeURIComponent(url);
  const shareText = [title, excerpt, content].filter(Boolean).join("\n\n");
  const encodedShareText = encodeURIComponent(shareText);
  const excerptText = [title, excerpt].filter(Boolean).join("\n\n");
  const encodedExcerptText = encodeURIComponent(excerptText);

  return (
    <div className="flex items-center gap-2" aria-label="Share this article">
      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedShareText}`}
        target="_blank"
        rel="noopener noreferrer"
        className={iconClass}
        aria-label="Share on X"
      ><XIcon className="h-4 w-4" /></a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedExcerptText}`}
        target="_blank"
        rel="noopener noreferrer"
        className={iconClass}
        aria-label="Share on Facebook"
      ><FacebookIcon className="h-4 w-4" /></a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={iconClass}
        aria-label="Share on LinkedIn"
      ><LinkedInIcon className="h-4 w-4" /></a>
      <a
        href={`https://wa.me/?text=${encodedShareText}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={iconClass}
        aria-label="Share on WhatsApp"
      ><WhatsAppIcon className="h-4 w-4" /></a>
    </div>
  );
}

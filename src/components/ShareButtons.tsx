"use client";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const iconClass =
    "flex h-11 w-11 items-center justify-center rounded-full border border-[#17211b]/15 text-sm font-bold transition hover:border-[#17211b] hover:bg-[#17211b] hover:text-white";
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="flex items-center gap-2" aria-label="Share this article">
      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className={iconClass}
      >X</a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={iconClass}
      >f</a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={iconClass}
      >in</a>
      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={iconClass}
      >wa</a>
    </div>
  );
}

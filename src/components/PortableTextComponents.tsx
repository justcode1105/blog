import type { PortableTextComponents } from "@portabletext/react";
import { toPlainText } from "@portabletext/react";
import { urlFor } from "../../sanity/lib/image";
import { ImageCredits } from "./ImageCredits";

function headingId(children: React.ReactNode) {
  const text = toPlainText([{ _type: "block", children: children as never }] as never);
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function getYouTubeEmbedUrl(value: { url?: string }) {
  if (!value.url) return null;

  try {
    const url = new URL(value.url);
    let videoId = "";

    if (url.hostname === "youtu.be" || url.hostname === "www.youtu.be") {
      videoId = url.pathname.slice(1);
    } else if (url.hostname === "youtube.com" || url.hostname === "www.youtube.com") {
      videoId = url.searchParams.get("v") || url.pathname.split("/").filter(Boolean).pop() || "";
    }

    return /^[\w-]{11}$/.test(videoId)
      ? `https://www.youtube-nocookie.com/embed/${videoId}`
      : null;
  } catch {
    return null;
  }
}

export const portableTextComponents: PortableTextComponents = {
  marks: {
    link: ({ children, value }) => (
      <a
        href={value?.href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#1d4ed8] underline underline-offset-2"
      >
        {children}
      </a>
    ),
  },
  block: {
    h2: ({ children }) => (
      <h2 id={headingId(children)} className="scroll-mt-24 font-bold">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 id={headingId(children)} className="scroll-mt-24 font-bold">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 id={headingId(children)} className="scroll-mt-24 font-bold">
        {children}
      </h4>
    ),
  },
  types: {
    image: ({ value }) => {
      if (!value?.asset?._ref) return null;

      return (
        <figure className="my-8">
          <img
            src={urlFor(value).width(1200).height(675).fit("max").url()}
            alt={value.alt || ""}
            className="w-full rounded-[1.25rem]"
            loading="lazy"
          />
          <ImageCredits
            credit={value.credit}
            licence={value.licence}
            sourceUrl={value.sourceUrl}
          />
          {value.caption && (
            <p className="mt-2 text-center text-sm text-[#0f172a]/55">
              {value.caption}
            </p>
          )}
        </figure>
      );
    },
    youtube: ({ value }) => {
      const embedUrl = getYouTubeEmbedUrl(value);
      if (!embedUrl) return null;

      return (
        <figure className="my-10">
          <div className="aspect-video overflow-hidden rounded-[1.25rem] bg-[#dbeafe]">
            <iframe
              className="h-full w-full"
              src={embedUrl}
              title="YouTube video"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          <figcaption className="mt-3 text-center text-sm text-[#0f172a]/55">
            Watch on YouTube
          </figcaption>
        </figure>
      );
    },
  },
};

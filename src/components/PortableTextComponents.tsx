import type { PortableTextComponents } from "@portabletext/react";
import { urlFor } from "../../sanity/lib/image";

export const portableTextComponents: PortableTextComponents = {
  types: {
    image: ({ value }) => {
      if (!value?.asset?._ref) return null;

      return (
        <figure className="my-8">
          <img
            src={urlFor(value).width(1200).height(675).fit("max").url()}
            alt={value.alt || ""}
            className="w-full rounded-[1.25rem]"
          />
          {value.caption && (
            <figcaption className="mt-3 text-center text-sm text-[#17211b]/55">
              {value.caption}
            </figcaption>
          )}
        </figure>
      );
    },
  },
};

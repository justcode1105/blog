import { defineField } from "sanity";
import { IMAGE_LICENCES } from "../../src/lib/image-rights";

const licenceOptions = [
  { title: "Own work", value: "ownWork" },
  { title: "Stock", value: "stock" },
  { title: "Creative Commons", value: "creativeCommons" },
  { title: "Press kit", value: "pressKit" },
  { title: "Permission granted", value: "permissionGranted" },
  { title: "Unknown", value: "unknown" },
] satisfies { title: string; value: (typeof IMAGE_LICENCES)[number] }[];

export function imageMetadataFields() {
  return [
    defineField({
      name: "alt",
      title: "Alternative text",
      type: "string",
      validation: (rule) =>
        rule.required().warning("Describe the image for accessibility."),
    }),
    defineField({
      name: "sourceUrl",
      title: "Source URL",
      type: "url",
      validation: (rule) =>
        rule
          .uri({ scheme: ["http", "https"] })
          .custom((value, context) =>
            (context.parent &&
              typeof context.parent === "object" &&
              "licence" in context.parent &&
              context.parent.licence === "ownWork") ||
            (typeof value === "string" && value.length > 0)
              ? true
              : "Add a source URL unless this image is your own work.",
          ),
    }),
    defineField({
      name: "credit",
      title: "Credit",
      type: "string",
    }),
    defineField({
      name: "licence",
      title: "Licence type",
      type: "string",
      options: { list: licenceOptions, layout: "dropdown" },
      validation: (rule) => rule.required(),
    }),
  ];
}

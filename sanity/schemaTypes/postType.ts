import { defineField, defineType } from "sanity";
import { POST_CATEGORIES } from "../../src/lib/categories";

export const postType = defineType({
  name: "post",
  title: "Post",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "excerpt",
      title: "Excerpt",
      type: "text",
      rows: 3,
      description:
        "Recommended for search: summarize the article in one clear sentence of 140-160 characters.",
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "seoTitle",
      title: "SEO title",
      type: "string",
      description: "Optional search title. Aim for 50-60 characters and include the exact problem or query.",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "seoDescription",
      title: "SEO description",
      type: "text",
      rows: 3,
      description: "Optional search description. Summarize the answer in 140-160 characters.",
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "keywords",
      title: "Search keywords",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      description: "Add specific searches the article should answer.",
    }),
    defineField({
      name: "coverImage",
      title: "Cover image",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: POST_CATEGORIES.map(({ name, slug }) => ({ title: name, value: slug })),
        layout: "dropdown",
      },
      description: "Choose the main section this article belongs to.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "tags",
      title: "Tags",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
    }),
    defineField({
      name: "publishedAt",
      title: "Published at",
      type: "datetime",
    }),
    defineField({
      name: "newsletterSentAt",
      title: "Newsletter sent at",
      type: "datetime",
      readOnly: true,
    }),
    defineField({
      name: "views",
      title: "Views",
      type: "number",
      readOnly: true,
      initialValue: 0,
      validation: (rule) => rule.integer().min(0),
    }),
    defineField({
      name: "author",
      title: "Author",
      type: "reference",
      to: [{ type: "author" }],
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "array",
      of: [
        { type: "block" },
        {
          type: "image",
          title: "Image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Alternative text",
              type: "string",
              validation: (rule) =>
                rule.required().warning("Describe the image for accessibility."),
            }),
            defineField({
              name: "caption",
              title: "Caption",
              type: "string",
            }),
          ],
        },
        {
          name: "youtube",
          title: "YouTube video",
          type: "object",
          fields: [
            defineField({
              name: "url",
              title: "YouTube URL",
              type: "url",
              description: "Paste a YouTube watch, short, or youtu.be URL.",
              validation: (rule) =>
                rule.required().custom((value) => {
                  if (!value) return true;
                  try {
                    const url = new URL(value);
                    return ["youtube.com", "www.youtube.com", "youtu.be", "www.youtu.be"].includes(url.hostname)
                      ? true
                      : "Enter a valid YouTube URL.";
                  } catch {
                    return "Enter a valid YouTube URL.";
                  }
                }),
            }),
          ],
        },
      ],
    }),
  ],
});

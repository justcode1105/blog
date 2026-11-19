import { defineField, defineType } from "sanity";

export const feedbackType = defineType({
  name: "feedback",
  title: "Article Feedback",
  type: "document",
  fields: [
    defineField({
      name: "postId",
      title: "Post ID",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "helpful",
      title: "Was this helpful?",
      type: "boolean",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "comment",
      title: "Comment",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "submittedAt",
      title: "Submitted at",
      type: "datetime",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {
      postId: "postId",
      helpful: "helpful",
      submittedAt: "submittedAt",
    },
    prepare({ postId, helpful, submittedAt }) {
      return {
        title: helpful ? "Helpful" : "Not helpful",
        subtitle: `${postId ?? "Unknown post"} · ${submittedAt ? new Date(submittedAt).toLocaleDateString() : ""}`,
      };
    },
  },
});

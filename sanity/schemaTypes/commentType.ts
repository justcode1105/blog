import { defineField, defineType } from "sanity";

export const commentType = defineType({
  name: "comment",
  title: "Article Comments",
  type: "document",
  fields: [
    defineField({
      name: "postId",
      title: "Post ID",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required().min(2).max(80),
    }),
    defineField({
      name: "message",
      title: "Comment",
      type: "text",
      rows: 5,
      validation: (rule) => rule.required().min(2).max(2000),
    }),
    defineField({
      name: "approved",
      title: "Approved",
      type: "boolean",
      initialValue: false,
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
      name: "name",
      message: "message",
      approved: "approved",
      submittedAt: "submittedAt",
    },
    prepare({ name, message, approved, submittedAt }) {
      return {
        title: name || "Anonymous",
        subtitle: `${approved ? "Approved" : "Pending"} · ${message || ""} · ${submittedAt ? new Date(submittedAt).toLocaleDateString() : ""}`,
      };
    },
  },
});

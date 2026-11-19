import { defineField, defineType } from "sanity";

export const pollType = defineType({
  name: "poll",
  title: "Poll",
  type: "document",
  fields: [
    defineField({
      name: "question",
      title: "Question",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "options",
      title: "Options",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "Option text",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "votes",
              title: "Votes",
              type: "number",
              initialValue: 0,
              readOnly: true,
            }),
          ],
          preview: {
            select: {
              label: "label",
              votes: "votes",
            },
            prepare({ label, votes }) {
              return {
                title: label,
                subtitle: `${votes || 0} votes`,
              };
            },
          },
        },
      ],
      validation: (rule) => rule.required().min(2),
    }),
  ],
});

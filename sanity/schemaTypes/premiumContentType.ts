import { defineField, defineType } from "sanity";
import { PremiumContentBodyInput } from "../components/PremiumContentInputs";

export const premiumContentType = defineType({
  name: "premiumContent",
  title: "Premium article content",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Article title",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "encryptedPayload",
      title: "Premium article body",
      type: "string",
      components: { input: PremiumContentBodyInput },
      description:
        "Editors with Clerk publicMetadata.role set to admin can edit this JSON. Sanity stores only encrypted content.",
    }),
  ],
});

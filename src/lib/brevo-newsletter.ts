import "server-only";

export async function requestNewsletterDoubleOptIn(email: string) {
  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  const templateId = Number(process.env.BREVO_DOI_TEMPLATE_ID);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (
    !apiKey ||
    !Number.isInteger(listId) ||
    listId <= 0 ||
    !Number.isInteger(templateId) ||
    templateId <= 0 ||
    !siteUrl
  ) {
    throw new Error("Brevo double opt-in configuration is incomplete");
  }

  const confirmationUrl = new URL("/newsletter/confirmed", siteUrl);
  const response = await fetch(
    "https://api.brevo.com/v3/contacts/doubleOptinConfirmation",
    {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        includeListIds: [listId],
        redirectionUrl: confirmationUrl.toString(),
        templateId,
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Brevo double opt-in request failed: ${response.status}`);
  }
}

# The DevBlog

A visually focused Next.js blog with an embedded Sanity Studio and dynamic social sharing cards.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` locally.

## Connect Sanity

1. Copy `.env.example` to `.env.local`.
2. Create a free project at [sanity.io](https://www.sanity.io/).
3. Set `NEXT_PUBLIC_SANITY_PROJECT_ID` and, if needed, `NEXT_PUBLIC_SANITY_DATASET`.
4. Set `SANITY_API_READ_TOKEN` to a server-side Sanity token with read access. `SANITY_API_WRITE_TOKEN` is required for poll votes, feedback, comments, and article view tracking.
5. Restart the development server.
6. Open `http://localhost:3000/studio` locally to edit posts.

The included demo article is shown until Sanity credentials are configured.

### Protecting premium content

The Sanity dataset must be private for premium content to be protected from direct Sanity API reads. In Sanity Manage, open **API → Datasets** and change the dataset access to **Private**. Keep `SANITY_API_READ_TOKEN` server-only; never add it to a `NEXT_PUBLIC_` variable. The embedded Studio continues to use Sanity's own authenticated Studio access.

If a dataset remains public, a visitor can query premium post documents directly even when the Next.js article page shows a teaser.

## Paid membership (Dodo Payments)

Public plan prices are maintained in `src/lib/pricing.ts`: Supporter is $5 USD per month or $51 per year, and Premium is $10 USD per month or $102 per year (15% off the monthly rate paid for twelve months). Confirm that matching products and prices exist in the live Dodo Payments catalog before enabling live checkout.

The current checkout integration is test-mode only and accepts one product ID through `DODO_PREMIUM_PRODUCT_ID`; it does not yet select between plans or billing intervals. The pricing buttons currently lead to Clerk sign-up rather than checkout.

To test the existing integration, set `DODO_PAYMENTS_API_KEY` to a test-mode API key and `DODO_PREMIUM_PRODUCT_ID` to a test product ID. Create a Dodo webhook endpoint at `https://your-domain.com/api/webhooks/dodo` with the test-mode signing secret in `DODO_PAYMENTS_WEBHOOK_KEY`. Subscribe to the subscription lifecycle events: `active`, `renewed`, `past_due`, `on_hold`, `cancelled`, `expired`, `failed`, `updated`, `paused`, `unpaused`, and `plan_changed`. Set `BREVO_PREMIUM_LIST_ID` to the Brevo list used for premium members; the existing `BREVO_API_KEY` is used for list updates.

Checkout sessions include the signed-in Clerk user ID in Dodo metadata. The webhook is the source of truth for membership; the return URL does not grant access.

## Enable instant post updates

Create a Sanity webhook that sends post changes to:

`https://your-domain.com/api/revalidate`

Set `SANITY_WEBHOOK_SECRET` in Vercel to the same secret configured in Sanity.
`SANITY_REVALIDATE_SECRET` is also accepted for existing deployments. The webhook
URL must end in `/api/revalidate` with no trailing slash and should return `200`.

## Android TWA and Google Play

The web app is installable and exposes:

- Manifest: `/manifest.webmanifest`
- Service worker: `/sw.js`
- Digital Asset Links: `/.well-known/assetlinks.json`

Set these deployment environment variables after generating the Android package:

```text
ANDROID_PACKAGE_NAME=tech.thedevblog.digest
ANDROID_SHA256_CERT_FINGERPRINTS=<SHA-256 fingerprint(s)>
```

`ANDROID_SHA256_CERT_FINGERPRINTS` accepts a comma-separated list. Use
uppercase colon-separated SHA-256 values from the Play Console app signing
certificate and upload certificate. Include both when they differ.

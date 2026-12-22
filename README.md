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

### Audit image rights metadata

Run the read-only audit with access to the Sanity dataset and, when premium
posts exist, the premium-content encryption key available in the environment.
For private datasets, configure `SANITY_API_READ_TOKEN`:

```bash
node --env-file=.env.local scripts/audit-image-rights.mjs > image-rights-audit.csv
```

The CSV contains one row per published article image, including cover and
in-body images, source and credit metadata, the image URL, and missing or
unknown source/licence flags. The script only queries Sanity; it does not edit
or delete content.

### Protecting premium content

The Sanity dataset must be private for premium content to be protected from direct Sanity API reads. In Sanity Manage, open **API → Datasets** and change the dataset access to **Private**. Keep `SANITY_API_READ_TOKEN` server-only; never add it to a `NEXT_PUBLIC_` variable. The embedded Studio continues to use Sanity's own authenticated Studio access.

If a dataset remains public, a visitor can query premium post documents directly even when the Next.js article page shows a teaser.

## Paid membership (Dodo Payments)

Plan prices are maintained in `src/lib/pricing.ts`: Supporter is $5 USD per month or $51 per year, and Premium is $10 USD per month or $102 per year. Both paid plans include premium articles and ad-free reading. Checkout verifies the configured Dodo product is recurring, billed monthly/yearly as selected, and matches the advertised USD amount before creating a session.

Create these four recurring products in the Dodo live catalog, with USD pricing and a billing frequency of one month or one year as shown:

| Product | Price | Environment variable |
| --- | ---: | --- |
| Supporter monthly | $5 USD / month | `DODO_SUPPORTER_MONTHLY_PRODUCT_ID` |
| Supporter yearly | $51 USD / year | `DODO_SUPPORTER_YEARLY_PRODUCT_ID` |
| Premium monthly | $10 USD / month | `DODO_PREMIUM_MONTHLY_PRODUCT_ID` |
| Premium yearly | $102 USD / year | `DODO_PREMIUM_YEARLY_PRODUCT_ID` |

Configure these server-only variables separately for test and live deployments:

| Variable | Purpose |
| --- | --- |
| `DODO_PAYMENTS_API_KEY` | API key for the selected Dodo environment |
| `DODO_PAYMENTS_ENVIRONMENT` | `test_mode` for development/previews or `live_mode` for production |
| `DODO_PAYMENTS_WEBHOOK_KEY` | Webhook signing key from that same Dodo environment |
| `DODO_SUPPORTER_MONTHLY_PRODUCT_ID` | Supporter monthly product ID from the mapping above |
| `DODO_SUPPORTER_YEARLY_PRODUCT_ID` | Supporter yearly product ID from the mapping above |
| `DODO_PREMIUM_MONTHLY_PRODUCT_ID` | Premium monthly product ID from the mapping above |
| `DODO_PREMIUM_YEARLY_PRODUCT_ID` | Premium yearly product ID from the mapping above |
| `DODO_CHECKOUT_ENABLED` | Must be `true` to enable purchases; leave `false` until production setup and the refund/cancellation policy are finalized |
| `BREVO_API_KEY` | API key for paid-member list synchronization |
| `BREVO_PREMIUM_LIST_ID` | Brevo list ID shared by paid members |

Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS origin. Product IDs must match their plan/cadence and the prices in `src/lib/pricing.ts`. Do not reuse test IDs, API keys, or webhook keys in production. Never expose the Dodo API key or webhook key through a `NEXT_PUBLIC_` variable.

Create a Dodo webhook endpoint at `https://your-domain.com/api/webhooks/dodo` in each Dodo environment and configure its matching signing key. Subscribe to the subscription lifecycle events: `active`, `renewed`, `past_due`, `on_hold`, `cancelled`, `expired`, `failed`, `updated`, `paused`, `unpaused`, and `plan_changed`. The webhook verifies the signature, retrieves current subscription state, and updates Clerk membership and the Brevo paid-member list. The checkout return URL never grants access.

Signed-in members can manage or cancel their subscription through the Dodo customer portal. Cancellation/refund terms in the public policy pages still contain TODOs; finalize and review those terms before setting `DODO_CHECKOUT_ENABLED=true`.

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

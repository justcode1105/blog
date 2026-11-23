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
4. Set `SANITY_API_WRITE_TOKEN` to a server-side Sanity token with write access. This is required for poll votes, feedback, comments, and article view tracking.
5. Restart the development server.
6. Open `http://localhost:3000/studio` locally to edit posts.

The included demo article is shown until Sanity credentials are configured.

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

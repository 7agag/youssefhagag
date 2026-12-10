# Youssef Hagag Portfolio

TanStack Start + React portfolio with a passcode-protected CMS backed by Firebase
(Firestore for content, Cloudinary for media).

## Development

```bash
cp .env.example .env   # fill in the values below
npm install
npm run dev            # dev server
npm test               # vitest unit tests
npm run typecheck      # tsc --noEmit
npm run build          # client + SSR + prerender
```

## Environment variables

All configuration comes from `import.meta.env` (`VITE_*`). Missing values are
reported in the console and in the CMS drawer; nothing falls back to hardcoded
credentials.

| Variable | Purpose |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project id |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase sender id |
| `VITE_FIREBASE_APP_ID` | Firebase web app id |
| `VITE_APP_ID` | Firestore app id, used in `artifacts/<appId>/public/data/...` |
| `VITE_CMS_COLLECTION` | CMS collection name (`portfolio_cms`) |
| `VITE_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Cloudinary unsigned upload preset |

`VITE_*` values are inlined into the client bundle at build time, so CI must
provide the same variables. This is safe for Firebase web keys and an unsigned
Cloudinary preset.

## Cloudinary setup

1. Create an unsigned upload preset named `portfolio`.
2. Point the preset at the `youssef-dev-portfolio` folder (the app does not send
   a `folder` field).
3. Enable delivery of PDF/ZIP files on the Cloudinary account so the CV link
   opens in the browser.

Uploads use `https://api.cloudinary.com/v1_1/<cloud>/auto/upload`. Screens,
project icons and the portrait are resized/compressed to WebP in the browser
first; the CV PDF is uploaded as-is (10 MB limit). Only the returned
`secure_url` is stored.

## CMS persistence model

Firestore documents are capped at 1 MiB, so the CMS does not write a single
monolithic document. Content is split under
`artifacts/{appId}/public/data/{cmsCollection}/`:

| Document | Contents |
| --- | --- |
| `main` | `schemaVersion: 2`, all site sections (profile, links, ticker, metrics, experience, education, …), `projectOrder` |
| `security` | `{ sha256, updatedAt, updatedBy }` — passcode hash only, never touched by content saves |
| `project_<projectId>` | project fields without screens/flows + `flowOrder` |
| `flow_<projectId>__<flowId>` | flow names + screen chunk count |
| `screens_<projectId>__<flowId>__<n>` | up to 200 screens (`id`, `label`, `url`, `order`) per document |

Legacy `main.payload` documents (including flat `screens`) are still read
transparently. Saving writes the split documents first and flips `main` to
schema version 2 last, so the public site never observes a partial portfolio.
Stale split documents are cleaned up after the flip.

No portfolio state is cached in `localStorage`/`sessionStorage`; Firestore is
the single source of truth.

### Base64 assets

A legacy item that still contains a `data:image/...;base64,...` or
`data:application/pdf;base64,...` value is never copied into a new document.
The CMS lists every such asset and blocks saving until it is re-uploaded to
Cloudinary.

## Firestore rules

The app reads the CMS collection in realtime and writes with anonymous auth:

```
match /artifacts/{appId}/public/data/{document=**} {
  allow read: if true;
  allow write: if request.auth != null;
}
```

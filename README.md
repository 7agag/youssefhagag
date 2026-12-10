# Youssef Hagag Portfolio

TanStack Start + React portfolio with a passcode-protected CMS backed by Firebase
(Firestore for content, Firebase Storage for media).

## Development

```bash
npm install
npm run dev        # dev server
npm test           # vitest unit tests
npm run typecheck  # tsc --noEmit
npm run build      # client + SSR + prerender
```

## CMS persistence model

Firestore documents are capped at 1 MiB, so the CMS no longer writes a single
monolithic `portfolio_cms/main` document. Content is split into small documents
under `artifacts/{appId}/public/data/portfolio_cms/`:

| Document | Contents |
| --- | --- |
| `main` | `schemaVersion: 2`, all site-level sections (profile, ticker, metrics, experience, education, …), `projectOrder` |
| `security` | `{ sha256, updatedAt, updatedBy }` — passcode hash only, never touched by content saves |
| `project_<projectId>` | project fields without screens/flows + `flowOrder` |
| `flow_<projectId>__<flowId>` | flow names + screen chunk count |
| `screens_<projectId>__<flowId>__<n>` | up to 200 screens (`id`, `label`, `url`) per document |

Screens, the portrait and the CV are uploaded as files to Firebase Storage; only
their download URLs are stored in Firestore. Legacy documents that still use
`main.payload` (including base64 screen URLs) are read transparently, and any
embedded base64 media is migrated to Storage on the next admin **Save**.

Saving writes the split documents first and flips `main` to schema version 2
last, so the public site never observes a partially published portfolio.

## Required Firebase rules

Firestore must allow the app to read the `portfolio_cms` collection (the realtime
listener queries it) and allow authenticated writes:

```
match /artifacts/{appId}/public/data/{document=**} {
  allow read: if true;
  allow write: if request.auth != null;
}
```

Storage rules ship in [`storage.rules`](./storage.rules) and are referenced by
[`firebase.json`](./firebase.json). Deploy them with:

```bash
firebase deploy --only storage
```

Media is publicly readable (it is rendered on the public site) and writable only
by authenticated sessions, which matches the CMS anonymous-auth flow.

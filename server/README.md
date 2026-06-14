# CoreCast — Publishing Engine (server)

This is the **server-side publishing layer** the CoreCast prototype only mocked
(handoff README §4–§8). The prototype's `connect()` flips a boolean and the
"Publish now / Schedule post" buttons are inert; this service makes them real:
OAuth token vault, per-platform adapters, validation, parallel fan-out publish,
a scheduler, and the §6 REST API over the §8 data model.

It **runs end-to-end today** against a `MockAdapter` (no developer apps,
approvals, or network required), so the whole flow — connect → compose →
publish-now/schedule → queue → per-platform results — is exercisable and tested.
The real per-platform adapters are implemented at the level of correct OAuth
URLs/scopes and publish request shapes; they go live once each platform's
credentials and approvals are in place.

## Quick start

```bash
cd server
npm install
cp .env.example .env        # optional — dev falls back to safe defaults
npm run seed                # load CORE's real clients + mock tokens
npm run dev                 # API on http://localhost:4000  (mock backend)
npm test                    # 17 tests: validation + publish/schedule/idempotency
npm run typecheck
```

Smoke test (after `npm run dev`):

```bash
curl localhost:4000/health
curl -X POST localhost:4000/clients/nssc/posts \
  -H 'content-type: application/json' \
  -d '{"text":"Hello 🏐","platforms":["facebook","x"],"mode":"now"}'
# → { "postId": "...", "status":"published",
#     "results":[{"platform":"facebook","ok":true,"platformPostId":"..."}, ...] }
```

## How it maps to the handoff

| Handoff section | Where it lives |
|---|---|
| §4.1 OAuth connect, token vault | `services/connections.ts`, `crypto/vault.ts`, `services/tokens.ts` |
| §4.2 Publish-now (validate → media → fan-out → per-platform results) | `services/publish.ts`, `platforms/validate.ts`, `services/media.ts` |
| §4.3 Scheduling + queue (UTC, timezone-correct) | `services/posts.ts`, `time.ts`, `scheduler/worker.ts` |
| §4.5 Per-platform adapters behind one interface | `platforms/types.ts` + `platforms/direct/*`, `platforms/mock.ts`, `platforms/aggregator.ts` |
| §5 Architecture (multi-tenant, adapters, idempotent jobs) | `domain.ts`, `platforms/registry.ts`, `services/publish.ts` |
| §6 REST contract | `api/server.ts` |
| §8 Data model | `store/types.ts` (interface), `store/jsonStore.ts` (dev), `prisma/schema.prisma` (prod) |

## Architecture notes

- **Adapters, not conditionals.** Every platform implements `PlatformAdapter`
  (`publish` / `authorizeUrl` / `exchangeCode` / `refresh`). The registry picks
  the implementation from `PUBLISH_BACKEND`; nothing else branches on platform.
- **The §12.1 fork stays open.** `PUBLISH_BACKEND=mock|direct|aggregator`.
  `direct` = seven per-platform API adapters; `aggregator` = one Ayrshare-style
  adapter for all seven. Because the interface is identical, choosing is a
  one-line registry change — see "Direct vs aggregator" below.
- **Secrets stay server-side.** Tokens are AES-256-GCM encrypted in the vault
  and only ever decrypted inside `services/tokens.ts`. The browser sees only
  `connected / handle / followerCount`.
- **Idempotent publish.** Each `post_target` publishes once; a retried run
  (scheduler restart, manual retry) skips already-`published` targets, so a post
  never double-posts. Posts also carry an idempotency key.
- **Timezone-correct scheduling.** Wall-clock + IANA zone → UTC instant
  (`time.ts`, via `Intl`, no date lib). Stored and scanned in UTC.
- **Pluggable persistence.** Services talk to the `Store` interface. Dev uses a
  file-backed JSON store (zero external DB); production swaps in Prisma/Postgres
  (`prisma/schema.prisma`) behind the same interface.
- **Pluggable scheduler.** The in-process poller (`scheduler/worker.ts`) is the
  seam for a managed queue (BullMQ / Cloud Tasks / Temporal). Idempotency makes
  at-least-once delivery safe.

## Direct vs aggregator (decide before going live — handoff §12.1)

```
PUBLISH_BACKEND=mock        # default: works now, no external calls (dev/test)
PUBLISH_BACKEND=direct      # per-platform APIs — needs each platform's dev app,
                            # app review, and (X) a paid tier. Weeks of approvals.
PUBLISH_BACKEND=aggregator  # route via Ayrshare/Buffer-style API — fastest v1,
                            # per-post fee, less control. Set AGGREGATOR_API_KEY.
```

The reality check from handoff §4.5 holds: TikTok, Meta (IG/FB), LinkedIn, and X
all gate live publishing behind app review and/or paid tiers. The code is ready;
the approvals are the long pole. Start them early or ship on the aggregator
backend first and migrate platform-by-platform.

## REST endpoints (handoff §6)

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | backend + adapter/vault status |
| GET | `/clients` | list the agency's clients |
| GET | `/clients/:id` | client + browser-safe account views |
| POST | `/clients/:id/accounts/:platform/connect` | start OAuth → `{ url }` |
| GET | `/oauth/:platform/callback` | exchange code, store tokens, redirect to app |
| DELETE | `/clients/:id/accounts/:platform` | disconnect (revoke + delete token) |
| POST | `/clients/:id/accounts/refresh` | "Refresh tokens" button |
| POST | `/media` | host media → public URL for the composer |
| POST | `/clients/:id/posts` | publish-now or schedule → per-platform results |
| GET | `/clients/:id/posts?status=scheduled` | queue / calendar feed |
| GET | `/posts/:id` | post + targets + media |

## What is intentionally stubbed

- **Real platform network calls** run only under `PUBLISH_BACKEND=direct`/
  `aggregator` with credentials; some flows (IG/TikTok video container polling,
  YouTube resumable byte-streaming, X media upload) are marked with the exact
  spot the remaining step plugs in.
- **Media CDN upload** (`services/media.ts` `storeToCdn`) is a pass-through;
  production uploads bytes to S3/GCS and returns the CDN URL.
- **Insights polling** (handoff §4.4) is the lowest priority and not built yet —
  the `metric` model and `platformPostId` storage are in place for it.
- **Auth/multi-tenant guard** — the dev API serves a single seeded agency;
  production scopes every route by the authenticated agency/user.

## Next phase

The front end is already designed (handoff §3, §10). The recreation wires the
prototype's Composer/Connections/Schedule screens to these endpoints via a
data-fetching layer (React Query/SWR), dropping the in-memory `CLIENTS`/`POSTS`.
The contract above is what those screens consume.

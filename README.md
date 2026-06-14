# CoreCast

A multi-client social media management tool for **CORE Brand Marketing** — pick
a client, write one post, choose platforms, and **publish now** or **schedule**;
a calendar/queue shows what's lined up.

This repository turns the design handoff into a working product. The handoff
([`design/README.md`](design/README.md)) shipped a high-fidelity React prototype
where the entire publish/connect/schedule flow is **mocked in browser state**,
plus a spec for the back end the prototype doesn't have. The priority it sets is
explicit: *ship the publishing engine first; the UI is already designed.*

## Status

| Piece | State |
|---|---|
| **Publishing engine** (`server/`) | ✅ Built & tested — OAuth token vault, 7 per-platform adapters behind one interface, validation, parallel fan-out publish with per-platform results, timezone-correct scheduler, §6 REST API over the §8 data model. Runs end-to-end on a mock backend; `npm test` green. |
| **Front end** (`web/`) | ✅ Built — React + TypeScript SPA recreating the **Composer, Connections, and Schedule** screens with the prototype's exact design tokens, wired to the live API (React Query). "Publish now / Schedule" and "Connect / Disconnect / Refresh" are real. Builds clean. |
| **Analytics / Dashboard / AI** | ⏳ Deferred (handoff says ship publishing first, analytics last). |

## Repository layout

```
server/          The publishing engine (Node/TypeScript). See server/README.md.
web/             React + TypeScript SPA front end.       See web/README.md.
design/          The original handoff: prototype source + spec (reference only).
```

## Getting started

Two processes — the API and the web app:

```bash
# 1. API (terminal A)
cd server
npm install
npm run seed     # load CORE's real clients (Trawick Homes, Top Shelf, NSSC, …)
npm run dev      # http://localhost:4000  (mock backend — publish/schedule work)

# 2. Web app (terminal B)
cd web
npm install
npm run dev      # http://localhost:3000  → open this
```

Pick a client, write a post, hit **Publish now** (watch the per-platform
results) or **Schedule** it (see it in the Calendar/Queue). On Connections,
**Connect** runs the real OAuth round-trip (instant against the mock backend).

See [`server/README.md`](server/README.md) for the back-end architecture, the
**direct-API vs aggregator** decision (handoff §12.1), and the endpoint list;
[`web/README.md`](web/README.md) for the front-end structure.

## Key decisions still owned by the team

1. **Direct platform APIs vs an aggregator** (handoff §12.1) — biggest fork;
   the engine supports both via `PUBLISH_BACKEND`, but cost/timeline differ.
2. **Which platforms for v1** — FB + IG + X cover most currently-connected
   accounts; TikTok/LinkedIn/YouTube/Pinterest need heavier app review.
3. **Hosting & secret management** for the token vault (KMS-backed key).
4. **Scheduler infra** — the in-process poller vs a managed job queue.

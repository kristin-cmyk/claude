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
| **Front end** | ⏳ Next phase — the prototype in `design/` is the pixel-accurate spec; recreation wires its Composer/Connections/Schedule screens to the server's REST API. |

## Repository layout

```
server/          The publishing engine (Node/TypeScript). See server/README.md.
design/          The original handoff: prototype source + spec (reference only).
```

## Getting started

```bash
cd server
npm install
npm run seed     # load CORE's real clients (Trawick Homes, Top Shelf, NSSC, …)
npm run dev      # API on :4000, mock publishing backend — publish/schedule work
npm test
```

See [`server/README.md`](server/README.md) for the architecture, the
**direct-API vs aggregator** decision (handoff §12.1), the full endpoint list,
and what's intentionally stubbed pending platform approvals.

## Key decisions still owned by the team

1. **Direct platform APIs vs an aggregator** (handoff §12.1) — biggest fork;
   the engine supports both via `PUBLISH_BACKEND`, but cost/timeline differ.
2. **Which platforms for v1** — FB + IG + X cover most currently-connected
   accounts; TikTok/LinkedIn/YouTube/Pinterest need heavier app review.
3. **Hosting & secret management** for the token vault (KMS-backed key).
4. **Scheduler infra** — the in-process poller vs a managed job queue.

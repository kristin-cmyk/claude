# Handoff: Real Publishing for CoreCast

> Goal of this package: take the **CoreCast** social-auto-poster prototype and make the
> "Schedule post" / "Publish now" buttons *actually publish* to the connected social
> accounts. Everything in the prototype today is front-end only — the UI, the connection
> flow, and the queue all render from mock data. This document tells a developer (using
> Claude Code) exactly what to build to turn it into a working product.

---

## 1. Overview

**CoreCast** is a multi-client social media management tool built for **CORE Brand
Marketing**, an agency that runs social for several clients (Trawick Homes, Top Shelf
Effingham/Godfrey, NSSC Volleyball, The Screen Guardians, Kristin Korn, etc.). A user
picks a client, writes one post, selects which of that client's connected platforms to
publish to, and either **publishes now** or **schedules** it. A calendar/queue shows
what's lined up, and an analytics view reports back performance.

The piece that does not exist yet is the **publishing engine**: OAuth token exchange,
secure token storage, the platform API calls that actually create posts, media upload,
and a scheduler that fires queued posts at their appointed time. This handoff is scoped
to **that engine plus the data/back-end it requires** — the front end is already designed.

**Supported platforms (in priority order used throughout the UI):**
`instagram, x, linkedin, facebook, tiktok, youtube, pinterest`

---

## 2. About the design files

The files in this bundle are **design references created in HTML/React-via-Babel** — a
clickable prototype showing the intended look and behavior. **They are not production
code to ship directly.** The Babel-in-the-browser setup, the `window`-global module
pattern, and the inline mock data are prototype conveniences, not architecture
recommendations.

**The task is to recreate the publishing experience in a real codebase** — using a proper
framework (the prototype is React, so a React/Next.js front end + a Node/TypeScript or
Python back end is the natural target, but use whatever the team's stack is) — and, most
importantly, to build the **server-side publishing layer the prototype only mocks.**

Treat the HTML as the **spec for the UI and the user-facing behavior**. Treat Section 4–7
below as the spec for the back end the prototype doesn't have.

---

## 3. Fidelity

**High-fidelity.** Colors, typography, spacing, component states, and copy are final.
Recreate the UI pixel-accurately using the codebase's component library, and pull exact
values from Section 9 (Design Tokens) and the `src/` files. The data is mock; the visual
design is the target.

---

## 4. What "publishing" needs (the core of this handoff)

The prototype fakes four things that must become real. In rough build order:

### 4.1 OAuth connection per account (`Connections` page)
Today: clicking **Connect** opens a fake `ConnectModal` and flips an in-memory
`connected: true` flag. Real version:

- Each platform needs a registered **developer app** with a client ID/secret and an OAuth
  redirect URL. The "Connect" button must start a real **OAuth 2.0 authorization-code
  flow** (most of these are PKCE-capable) in a popup or redirect.
- On callback, exchange the code for an **access token + refresh token**, fetch the
  account's profile (handle, follower count, avatar, the platform's internal account/page
  ID), and persist all of it against `(client_id, platform)`.
- **Tokens are secrets** — encrypt at rest, never expose them to the browser. The front
  end should only ever see "connected / not connected", the handle, and follower count
  (exactly the fields the prototype's `account` object already carries).
- The **"Refresh tokens"** button (top-right of Connections) should re-run the refresh-token
  grant for every account and update expiry timestamps. Several platform tokens are
  short-lived (see 4.5) and must be auto-refreshed by a background job, not just on click.

### 4.2 Publish-now (`Composer` → "Publish now")
When `mode === 'now'`, the **Publish now** button must:
1. Validate per-platform: character limits (table below), media requirements (e.g.
   Instagram feed requires an image; YouTube requires a video; Pinterest requires an
   image + destination link), and that each selected account is connected with a valid token.
2. Upload any media to the platform (or to your CDN first, then hand the platform a URL —
   several APIs require a public URL rather than a raw upload).
3. Fan out **one API call per selected platform**, in parallel, each with its own
   error handling. A post going to 4 platforms is 4 independent publish jobs.
4. Return per-platform results so the UI can show partial success ("posted to 3 of 4,
   X failed: rate-limited").

**Character limits already encoded in the Composer** (keep these authoritative):
| Platform | Limit |
|---|---|
| X | 280 |
| Instagram | 2 200 |
| LinkedIn | 3 000 |
| Facebook | 5 000 |
| TikTok | 2 200 |
| YouTube | 100 (title) |
| Pinterest | 500 |

### 4.3 Scheduling + the queue (`Composer` → "Schedule post", `Schedule` view)
When `mode === 'schedule'`, the post is saved with a future `date`/`time` and `status:
'scheduled'` instead of publishing immediately. This requires:

- A **persisted post record** (schema in Section 8) and a **scheduler/worker** — a cron or
  queue (e.g. a job runner like BullMQ/Cloud Tasks/Temporal) that wakes at the scheduled
  time, runs the same publish path as 4.2, and flips the record to `published` or `failed`.
- **Timezone correctness**: store scheduled times in UTC; the agency works across at least
  IL/MO/FL clients. Capture the user's timezone and convert.
- The **calendar and queue views** must read from this table, not mock `POSTS`. The "Best
  time" chip in the composer currently sets a hardcoded time — wire it to real best-time
  data later or keep it as a heuristic for v1.

### 4.4 Reporting back (`Dashboard` / `Analytics`)
After a post publishes, store the returned **platform post ID**. A background job should
periodically pull metrics (reach, engagement, likes/comments) per post and per account via
each platform's insights API, replacing the mock `KPIS` / `REACH_SERIES` / `PLATFORM_PERF`
/ `TOP_POSTS`. This is the lowest-priority slice — ship publishing first.

### 4.5 Platform-by-platform notes
These APIs differ enough that each is its own adapter. Build behind a common interface
(`publish(account, content) → {platformPostId}` / `connect()` / `refresh()`); don't
branch inline.

- **Instagram** — via the **Instagram Graph API** (requires an IG *Business/Creator*
  account linked to a Facebook Page). Two-step: create a media container from a **public
  image/video URL**, then publish the container. No plain-text posts. Long-lived tokens
  (~60 days) that must be refreshed.
- **Facebook** — **Pages API**; publish to a Page (not a personal profile) using a Page
  access token. Supports text, link, photo, video.
- **X (Twitter)** — **API v2** `POST /2/tweets`. Media uploaded via the v1.1/v2 media
  endpoint first. Note v2 access is **paid/tiered** with rate caps — confirm the agency's
  plan covers the expected volume.
- **LinkedIn** — **UGC / Posts API**, posting as an **Organization** (Page) for clients or
  a member. Requires the `w_organization_social` / `w_member_social` scopes and app review.
- **TikTok** — **Content Posting API**. Video-first; "direct post" vs "upload to drafts"
  modes have different approval requirements. Strict app-review process — start this early.
- **YouTube** — **Data API v3** `videos.insert` (resumable upload). The 100-char limit in
  the UI maps to the video **title**; description is separate. Heavy quota cost per upload.
- **Pinterest** — **API v5** create-pin; requires an image **and a destination link** plus
  a target board ID per account.

> **Reality check to surface to the user:** every one of these platforms requires its own
> developer app, and several (TikTok, Instagram/Facebook, LinkedIn, X) require **app review
> and/or a paid API tier** before they'll publish on behalf of other people's accounts.
> This is weeks of platform approvals, not just code. A common shortcut for v1 is to route
> through a **publishing aggregator** (e.g. Ayrshare, Phyllo, or a Buffer/Hootsuite-style
> API) that has already done those approvals — at the cost of a per-post/per-profile fee
> and less control. **Recommend the team decide direct-API vs aggregator before building**,
> because it changes almost everything in Section 4.

---

## 5. Recommended architecture

```
┌──────────────┐     OAuth popup      ┌─────────────────────┐
│   Front end  │ ───────────────────▶ │  Platform OAuth      │
│ (React/Next) │ ◀─── connected ───── │  servers             │
└──────┬───────┘                      └─────────────────────┘
       │ REST/RPC (no tokens ever leave server)
┌──────▼────────────────────────────────────────────────────┐
│  Back end (Node/TS or Python)                              │
│  • Auth + multi-tenant (agency → clients → accounts)       │
│  • Token vault (encrypted) + refresh job                   │
│  • Publish service → per-platform adapters                 │
│  • Scheduler/worker (cron or job queue)                    │
│  • Media service (upload → CDN public URL)                 │
│  • Insights poller                                         │
└──────┬───────────────────────────────┬────────────────────┘
       │                               │
┌──────▼───────┐               ┌───────▼────────┐
│  Postgres    │               │  Object store  │
│ (clients,    │               │  (media/CDN)   │
│  accounts,   │               └────────────────┘
│  posts,      │
│  tokens)     │
└──────────────┘
```

**Key principles**
- **Multi-tenant from day one.** The model is agency → many **clients** → each client has
  many **accounts** (platform connections). Every post and token is scoped to a client.
  The prototype's `CLIENTS` array and per-client `accounts` already encode this shape.
- **Secrets stay server-side.** The browser never holds a platform token.
- **Adapters, not conditionals.** One interface, seven implementations.
- **Idempotent publish jobs.** A retried scheduled post must not double-post — store a
  job/idempotency key and check platform post ID before re-sending.

---

## 6. Front-end ↔ back-end contract (suggested endpoints)

| Action | Endpoint | Notes |
|---|---|---|
| Start connect | `POST /clients/:id/accounts/:platform/connect` | returns OAuth URL |
| OAuth callback | `GET /oauth/:platform/callback` | exchanges code, stores tokens |
| Disconnect | `DELETE /clients/:id/accounts/:platform` | revokes + deletes token |
| Refresh tokens | `POST /clients/:id/accounts/refresh` | the "Refresh tokens" button |
| Publish now | `POST /clients/:id/posts` `{platforms, text, media, mode:'now'}` | returns per-platform result |
| Schedule | `POST /clients/:id/posts` `{…, mode:'schedule', scheduledAt}` | returns `status:'scheduled'` |
| List queue/calendar | `GET /clients/:id/posts?status=scheduled` | feeds `Schedule` view |
| Upload media | `POST /media` | returns public URL for the composer |
| Analytics | `GET /clients/:id/analytics` | feeds `Dashboard` |

The publish response should be per-platform so the composer can show partial success:
```json
{ "postId": "p_123", "results": [
  { "platform": "instagram", "ok": true,  "platformPostId": "17900..." },
  { "platform": "x",         "ok": false, "error": "rate_limited" }
]}
```

---

## 7. State management

The prototype keeps everything in React state (`App.jsx`). For the real app:

- **Server is the source of truth** for clients, accounts, posts, and connection status.
  Use a data-fetching layer (React Query/SWR) — drop the in-memory `CLIENTS`/`POSTS`.
- **Local UI state** that stays client-side: the active client selection, composer draft
  text/media/selected-platforms/date/time/mode, the tweak/theme settings.
- **Connection status** (`connected` boolean, handle, follower count) is derived from the
  server's token vault — never set optimistically to "connected" before the OAuth callback
  succeeds (the prototype does this fake-flip; don't replicate it).

State variables that already exist in the composer and must persist server-side on submit:
`selected[]` (platforms), `text`, `img`/media, `date`, `time`, `mode` (`'schedule'|'now'`).

---

## 8. Data model (minimum)

```
agency        (id, name)                      -- "CORE Brand Marketing"
user          (id, agency_id, name, role)     -- Kristin = Admin
client        (id, agency_id, name, type, plan, color)
account        (id, client_id, platform, handle, follower_count,
               platform_account_id, status)   -- one row per connection
oauth_token   (account_id, access_token_enc, refresh_token_enc,
               scopes, expires_at)            -- encrypted, server-only
post          (id, client_id, author_id, body, status,
               scheduled_at, created_at)       -- status: draft|scheduled|publishing|published|failed
post_target   (id, post_id, platform, account_id, status,
               platform_post_id, error)        -- one row per platform fan-out
media_asset   (id, post_id, url, type, width, height)
metric        (post_target_id, captured_at, reach, engagement, likes, comments)
```
`status` values map directly to what the UI already renders: the queue filters
`status==='scheduled'`, drafts show `status==='draft'`, the calendar color-codes by status.

---

## 9. Design tokens (from `src/core.css`)

**Brand colors**
| Token | Value | Use |
|---|---|---|
| `--pink` / `--brand` | `#FF74EC` | primary accent, primary buttons |
| `--lime` | `#ECFF74` | secondary accent (AI / best-time chips) |
| `--green` / `--pos` | `#24AF60` | connected / positive |
| `--ink` / `--ink-1` | `#18141F` | primary text, dark buttons |
| `--neg` | `#F0476A` | errors / over-limit |

**Soft theme surfaces:** `--bg #F2F2F5` · `--surface #FFFFFF` · `--surface-2 #F7F7F9` ·
`--surface-3 #F0F0F4` · `--line #ECEAF0` · `--line-2 #E2DFE8`
**Text:** `--ink-1 #18141F` · `--ink-2 #5B5666` · `--ink-3 #908B9C`
**Soft fills:** `--brand-soft #FFE9FB` · `--lime-soft #FBFFE2` · `--pos-soft #E3F6EC` · `--neg-soft #FDE6EB`

Three themes ship (`data-theme="soft|vibrant|dark"`); accent is user-tweakable
(`--brand` override). See `core.css` for the vibrant/dark token sets.

**Typography:** `Poppins` (400–800) for UI; `Caveat` for the optional handwriting accents
(the "✦ / live ✨" scribbles — decorative, gate behind a setting as the prototype does).

**Radii:** `--r-sm 10` · `--r-md 14` · `--r-lg 20` · `--r-xl 26` (px)
**Shadows:** `--shadow-sm/md/lg` plus `--shadow-pink` for primary-button glow.

**Platform brand colors** (from `src/icons.jsx`, for the platform chips/icons):
IG `#E1306C` (gradient) · LinkedIn/FB blues · TikTok near-black · YouTube `#FF0000` ·
Pinterest `#E60023` · X `#18141F`.

---

## 10. Screens involved in publishing

### Composer (`src/Composer.jsx`) — **"Create post"**
- **Layout:** two layouts ship — `split` (editor left, sticky live preview right, grid
  `1fr 0.82fr`, max-width 1320) and `stacked` (editor, then a horizontal row of every
  platform preview, max-width 1080). Both use 16px gaps.
- **Account toggles:** a wrapping row of pill buttons (border-radius 13, ~7px padding),
  one per platform. Connected = solid; selected = pink border + `--brand-soft` fill + a
  pink check badge top-right. Not-connected = dashed border, grayed icon, "Connect" link
  that routes to Connections.
- **Editor:** borderless textarea (min-height 150, 15.5px), a media strip of 88×88 rounded
  thumbnails with an "Add media" dashed tile, and a toolbar (emoji / hashtag / image / link
  icon buttons + a lime "AI rewrite" button). Right side shows a live `chars / limit`
  counter that turns `--neg` when over the active platform's limit.
- **Schedule bar:** segmented `Schedule | Post now` toggle; in Schedule mode a date input +
  time input + a lime "Best time" chip. Right-aligned: ghost "Save draft" + primary
  "Schedule post" / "Publish now" (label + icon swap on `mode`). **These two primary
  buttons are the inert actions to wire up (Section 4.2 / 4.3).**
- **Live preview:** renders the post as each platform would show it (`PlatformPreview`),
  switchable by platform tab.

### Connections (`src/ClientWorkspace.jsx` → `Connections`) — **"Connections"**
- Header "Connected accounts" + count, "Refresh tokens" (ghost) and "Connect account"
  (primary) buttons.
- A gradient **health banner**: "Auto-publishing is active / partially set up", a progress
  bar of connected ÷ total, and a percentage.
- A **2-column grid of account cards** (48px platform icon, label, Connected/Not-connected
  chip, handle + follower count, Connect/Disconnect button).
- **`ConnectModal`** simulates the OAuth handoff — replace with the real OAuth flow (4.1).

### Schedule (`src/Schedule.jsx`) — **"Calendar" / "Queue"**
- **Calendar view:** month grid (7 cols, ~124px min-height cells), today highlighted with a
  pink circle, each cell lists `PostChip`s (time, truncated text, stacked platform icons,
  left border colored by status).
- **Queue view:** posts grouped by date with a big day header; each row shows time, media
  thumb, label chip, text, stacked platform icons, overflow menu. Filters to
  `status==='scheduled'`. **Both views must read real scheduled posts (Section 4.3).**

### Dashboard / Analytics (`src/Dashboard.jsx`, `src/analytics.jsx`)
KPI cards, stacked reach chart, per-platform performance, top posts — all mock today.
Wire to the insights poller (4.4) **last**.

---

## 11. Files in this bundle

| File | What it is |
|---|---|
| `CoreCast - Social Auto Poster.html` | App entry — load order + boot splash |
| `src/App.jsx` | Shell: sidebar, routing, client switching, connect/disconnect handlers, tweaks |
| `src/Composer.jsx` | **Create-post UI — the publish/schedule actions to make real** |
| `src/ClientWorkspace.jsx` | Client switcher, **Connections page + OAuth ConnectModal** |
| `src/Schedule.jsx` | Calendar + queue views |
| `src/Dashboard.jsx`, `src/analytics.jsx`, `src/Report.jsx` | Analytics/reporting (mock) |
| `src/Previews.jsx` | Per-platform post preview renderers |
| `src/AIAssistant.jsx` | AI copilot panel (caption generation) |
| `src/data.jsx` | Mock accounts, posts, KPIs, captions, best-times |
| `src/clients-data.jsx` | The agency's real client list + per-client account/connection state |
| `src/client-content.jsx` | Per-client mock draft/caption content |
| `src/ui.jsx`, `src/icons.jsx` | Shared UI primitives, icons, **PLATFORMS config + char limits** |
| `src/core.css` | Full design-token system (3 themes) |
| `tweaks-panel.jsx` | Tweak-panel scaffold (prototype-only) |

---

## 12. Decisions to make before building

1. **Direct platform APIs vs. an aggregator** (Ayrshare/Phyllo/etc.). Biggest fork —
   decide first (see 4.5). Drives cost, timeline, and ~all of Section 4.
2. **Which platforms for v1?** Facebook + Instagram + X cover most of the agency's
   currently-connected accounts; TikTok/LinkedIn/YouTube/Pinterest need heavier approvals.
3. **Hosting & secret management** for the token vault (KMS-backed encryption).
4. **Scheduler infra** — cron vs. a managed job queue (affects reliability/retries).
5. **Media pipeline** — do you upload to a CDN and hand platforms a URL, or stream uploads?
   Instagram/Pinterest effectively require a public URL.
6. **Approval timeline** — start TikTok/Meta/LinkedIn app review immediately; they gate
   launch more than the code does.

---

*This README is self-sufficient: a developer who wasn't in the original conversation should
be able to implement real publishing from this document plus the referenced design files.*

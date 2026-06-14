# CoreCast — Web (front end)

React + TypeScript SPA (Vite) that recreates the prototype's publishing screens
and wires them to the CoreCast API. This is the handoff's "already-designed"
front end (§3, §10), now real: the data comes from the server, not mock arrays
(§7), and the previously-inert Composer buttons actually publish.

## Run

```bash
npm install
npm run dev      # http://localhost:3000  (expects the API on :4000)
```

Set `VITE_API_BASE` (see `.env.example`) if the API isn't on `http://localhost:4000`.
The dev server runs on **:3000** to match the server's default `WEB_BASE_URL`
(CORS + the OAuth callback redirect target).

```bash
npm run build      # type-check + production build
npm run typecheck
```

## What's wired (handoff → screen)

| Screen | File | Behavior |
|---|---|---|
| **Composer** | `src/screens/Composer.tsx` | Select platforms, write, attach image/video, then **Publish now** (`POST /clients/:id/posts`, renders per-platform results — §4.2) or **Schedule** (timezone captured from the browser — §4.3). Live per-platform preview. |
| **Connections** | `src/screens/Connections.tsx` | **Connect** starts the real OAuth flow (§4.1) and redirects to the provider (instant round-trip on the mock backend); **Disconnect** / **Refresh tokens** hit the API. Status reflects the server's token vault. |
| **Schedule** | `src/screens/Schedule.tsx` | Calendar + queue read real posts (`GET /clients/:id/posts`), color-coded by status, with platform icons per post. |
| **Shell** | `src/App.tsx` | Sidebar, client switcher, routing. Client list + connection status from `GET /clients`. |

## Structure

```
src/
  api/        client.ts (typed fetch over §6) + hooks.ts (React Query)
  lib/        platforms.ts — platform meta + client-side rules (mirror of server)
  components/ Icon.tsx, PlatformIcon.tsx (ported from the prototype)
  previews/   Previews.tsx — per-platform live preview cards
  screens/    Composer, Connections, Schedule
  core.css    the prototype's design-token system (copied verbatim)
```

The design tokens, icons, and preview cards are ported faithfully from
`../design`. Validation rules in `lib/platforms.ts` mirror the server's
`PLATFORM_RULES` for instant composer feedback; the server re-validates
authoritatively.

## Notes

- **Sample media:** "Add image/video" attaches a sample public URL so platform
  media requirements (IG image, TikTok/YouTube video, Pinterest image+link) can
  be exercised end-to-end. A production composer uploads via `POST /media`.
- **Deferred:** Dashboard/Analytics/AI assistant from the prototype aren't built
  yet — the handoff sequences analytics last.

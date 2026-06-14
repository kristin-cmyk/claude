/**
 * HTTP API — implements the front-end ↔ back-end contract in README §6.
 * Thin layer: validate input (zod) → call a service → shape the response.
 * No business logic lives here.
 */
import express, { type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { config } from '../config';
import { isPlatform, type Platform, PLATFORMS } from '../domain';
import { allAdapters } from '../platforms/registry';
import { vaultConfigured } from '../crypto/vault';
import {
  completeConnect,
  disconnect,
  listAccountViews,
  startConnect,
} from '../services/connections';
import { hostMedia } from '../services/media';
import { createPost, getPostDetail, listPosts, PostError } from '../services/posts';
import { refreshAllTokens } from '../services/tokens';
import { store } from '../store';

/** Wrap an async handler so rejections hit the error middleware. */
const h =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);

function platformParam(req: Request): Platform {
  const p = req.params.platform ?? '';
  if (!isPlatform(p)) throw new HttpError(400, `Unknown platform: ${p}`);
  return p;
}

export function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Minimal CORS for the browser app.
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', config.webBaseUrl);
    res.header('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Idempotency-Key');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  // ── health ────────────────────────────────────────────────────────────────
  app.get('/health', (_req, res) => {
    res.json({
      ok: true,
      publishBackend: config.publishBackend,
      vaultConfigured: vaultConfigured(),
      adapters: allAdapters().map((a) => ({ platform: a.platform, configured: a.isConfigured() })),
    });
  });

  // ── clients ─────────────────────────────────────────────────────────────--
  app.get(
    '/clients',
    h(async (_req, res) => {
      // Single-agency dev seed; in prod scope by the authenticated agency.
      const agency = await store.getAgency('core-brand-marketing');
      const clients = agency ? await store.listClients(agency.id) : [];
      // Include browser-safe account views so the switcher can show connections.
      const withAccounts = await Promise.all(
        clients.map(async (client) => ({ ...client, accounts: await listAccountViews(client) })),
      );
      res.json({ clients: withAccounts });
    }),
  );

  app.get(
    '/clients/:id',
    h(async (req, res) => {
      const client = await store.getClient(req.params.id!);
      if (!client) throw new HttpError(404, 'Client not found');
      const accounts = await listAccountViews(client);
      res.json({ client, accounts });
    }),
  );

  // ── connections (OAuth) — README §4.1 ──────────────────────────────────────
  app.post(
    '/clients/:id/accounts/:platform/connect',
    h(async (req, res) => {
      const platform = platformParam(req);
      const { url } = await startConnect(req.params.id!, platform);
      res.json({ url });
    }),
  );

  app.get(
    '/oauth/:platform/callback',
    h(async (req, res) => {
      const platform = platformParam(req);
      const q = z.object({ state: z.string(), code: z.string() }).safeParse(req.query);
      if (!q.success) throw new HttpError(400, 'Missing state/code');
      const account = await completeConnect(platform, q.data.state, q.data.code);
      // Bounce back to the app's Connections page with a success flag.
      res.redirect(`${config.webBaseUrl}/connections?connected=${platform}&handle=${encodeURIComponent(account.handle)}`);
    }),
  );

  app.delete(
    '/clients/:id/accounts/:platform',
    h(async (req, res) => {
      await disconnect(req.params.id!, platformParam(req));
      res.json({ ok: true });
    }),
  );

  app.post(
    '/clients/:id/accounts/refresh',
    h(async (_req, res) => {
      const results = await refreshAllTokens();
      res.json({ results });
    }),
  );

  // ── media — README §6 ───────────────────────────────────────────────────--
  app.post(
    '/media',
    h(async (req, res) => {
      const body = z
        .object({ url: z.string().url(), type: z.enum(['image', 'video']) })
        .parse(req.body);
      res.json(await hostMedia(body));
    }),
  );

  // ── posts: publish-now / schedule — README §4.2/4.3 ────────────────────────
  app.post(
    '/clients/:id/posts',
    h(async (req, res) => {
      const body = createPostSchema.parse(req.body);
      try {
        const result = await createPost({
          clientId: req.params.id!,
          authorId: body.authorId ?? 'unknown',
          text: body.text,
          title: body.title ?? null,
          platforms: body.platforms,
          media: body.media,
          mode: body.mode,
          date: body.date,
          time: body.time,
          timezone: body.timezone,
          idempotencyKey: (req.header('Idempotency-Key') ?? body.idempotencyKey) || undefined,
        });
        // Shape per README §6: { postId, results: [...] }.
        res.status(result.outcome ? 200 : 201).json({
          postId: result.post.id,
          status: result.post.status,
          results: result.outcome?.results ?? [],
        });
      } catch (e) {
        if (e instanceof PostError) throw new HttpError(422, e.message, e.code);
        throw e;
      }
    }),
  );

  app.get(
    '/clients/:id/posts',
    h(async (req, res) => {
      const status = req.query.status as string | undefined;
      const valid = ['draft', 'scheduled', 'publishing', 'published', 'failed'];
      const posts = await listPosts(req.params.id!, valid.includes(status ?? '') ? (status as never) : undefined);
      // Attach each post's fan-out platforms + media so the calendar/queue can
      // render icons and thumbnails without an extra request per post.
      const withDetail = await Promise.all(
        posts.map(async (post) => {
          const [targets, media] = await Promise.all([store.listTargets(post.id), store.listMedia(post.id)]);
          return { ...post, platforms: targets.map((t) => t.platform), media };
        }),
      );
      res.json({ posts: withDetail });
    }),
  );

  app.get(
    '/posts/:id',
    h(async (req, res) => {
      const detail = await getPostDetail(req.params.id!);
      if (!detail) throw new HttpError(404, 'Post not found');
      res.json(detail);
    }),
  );

  // ── error handling ─────────────────────────────────────────────────────────
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: err.message, code: err.code });
    }
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request', issues: err.issues });
    }
    console.error('[api] unhandled error', err);
    res.status(500).json({ error: 'Internal error' });
  });

  return app;
}

const createPostSchema = z.object({
  authorId: z.string().optional(),
  text: z.string(),
  title: z.string().nullish(),
  platforms: z.array(z.enum(PLATFORMS)).min(1),
  media: z
    .array(
      z.object({
        url: z.string().url(),
        type: z.enum(['image', 'video']),
        width: z.number().optional(),
        height: z.number().optional(),
      }),
    )
    .optional(),
  mode: z.enum(['now', 'schedule']),
  date: z.string().optional(),
  time: z.string().optional(),
  timezone: z.string().optional(),
  idempotencyKey: z.string().optional(),
});

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string,
  ) {
    super(message);
  }
}

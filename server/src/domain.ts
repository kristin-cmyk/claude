/**
 * Domain types — the shapes that flow through the publishing engine.
 *
 * These mirror the data model in README §8 (agency → clients → accounts →
 * tokens, posts → post_targets → media/metrics). The persistence layer
 * (`store/`) stores exactly these; the Prisma schema in `prisma/schema.prisma`
 * is the production target for the same shapes on Postgres.
 */

export const PLATFORMS = [
  'instagram',
  'x',
  'linkedin',
  'facebook',
  'tiktok',
  'youtube',
  'pinterest',
] as const;

export type Platform = (typeof PLATFORMS)[number];

export function isPlatform(v: string): v is Platform {
  return (PLATFORMS as readonly string[]).includes(v);
}

/** Lifecycle of a post (README §8: draft|scheduled|publishing|published|failed). */
export type PostStatus = 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed';

/** Lifecycle of a single platform fan-out (one row of post_target). */
export type TargetStatus = 'pending' | 'publishing' | 'published' | 'failed' | 'skipped';

export type MediaType = 'image' | 'video';

// ─── Entities ─────────────────────────────────────────────────────────────────

export interface Agency {
  id: string;
  name: string;
}

export interface User {
  id: string;
  agencyId: string;
  name: string;
  role: 'admin' | 'member';
}

export interface Client {
  id: string;
  agencyId: string;
  name: string;
  type: string;
  plan: string;
  /** CSS color/gradient used by the UI avatar. */
  color: string;
  initials: string;
}

/** One social connection for a client (one row per platform). */
export interface Account {
  id: string;
  clientId: string;
  platform: Platform;
  handle: string;
  followerCount: number | null;
  /** The platform's own id for the page/profile/board we publish to. */
  platformAccountId: string | null;
  status: 'connected' | 'disconnected' | 'expired';
}

/**
 * Encrypted OAuth token set for an account. `accessTokenEnc`/`refreshTokenEnc`
 * are ciphertext produced by the vault — they MUST never be sent to the browser.
 */
export interface OAuthToken {
  accountId: string;
  accessTokenEnc: string;
  refreshTokenEnc: string | null;
  scopes: string[];
  /** Epoch millis when the access token expires, or null if non-expiring. */
  expiresAt: number | null;
  updatedAt: number;
}

export interface MediaAsset {
  id: string;
  postId: string;
  /** Public URL (CDN). Several platform APIs require a URL, not a raw upload. */
  url: string;
  type: MediaType;
  width: number | null;
  height: number | null;
}

export interface Post {
  id: string;
  clientId: string;
  authorId: string;
  body: string;
  /** YouTube uses this as the video title; optional for other platforms. */
  title: string | null;
  status: PostStatus;
  /** Epoch millis (UTC) the post should publish, or null for publish-now/draft. */
  scheduledAt: number | null;
  /** IANA timezone the user scheduled in, e.g. "America/Chicago". */
  timezone: string | null;
  /** Idempotency key — a retried scheduled run must not double-post. */
  idempotencyKey: string;
  createdAt: number;
  updatedAt: number;
}

/** One platform fan-out of a post (README §8: post_target). */
export interface PostTarget {
  id: string;
  postId: string;
  platform: Platform;
  accountId: string;
  status: TargetStatus;
  /** The platform's id for the created post, once published. */
  platformPostId: string | null;
  error: string | null;
  updatedAt: number;
}

export interface Metric {
  id: string;
  postTargetId: string;
  capturedAt: number;
  reach: number;
  engagement: number;
  likes: number;
  comments: number;
}

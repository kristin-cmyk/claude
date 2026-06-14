/**
 * Posts service — creating, scheduling, and listing posts (README §4.2/4.3, §6).
 *
 * `createPost` persists the post + one `post_target` per selected platform
 * (the fan-out rows), attaches media, and then either publishes immediately
 * (mode 'now') or leaves it `scheduled` for the worker to pick up.
 */
import { randomUUID } from 'node:crypto';
import type { MediaType, Platform, Post, PostStatus, PostTarget } from '../domain';
import { isPlatform } from '../domain';
import { store } from '../store';
import { zonedDateTimeToUtcMs } from '../time';
import { attachMedia } from './media';
import { type PublishOutcome, publishPost } from './publish';

export interface CreatePostInput {
  clientId: string;
  authorId: string;
  text: string;
  title?: string | null;
  platforms: string[];
  media?: { url: string; type: MediaType; width?: number; height?: number }[];
  mode: 'now' | 'schedule';
  /** Schedule mode: wall-clock the user picked, plus their timezone. */
  date?: string; // YYYY-MM-DD
  time?: string; // HH:MM
  timezone?: string; // IANA
  /** Optional caller-supplied idempotency key (else generated). */
  idempotencyKey?: string;
}

export interface CreatePostResult {
  post: Post;
  /** Present when mode === 'now'. */
  outcome?: PublishOutcome;
}

export async function createPost(input: CreatePostInput): Promise<CreatePostResult> {
  const client = await store.getClient(input.clientId);
  if (!client) throw new PostError('client_not_found', `Client ${input.clientId} not found`);

  const platforms = dedupePlatforms(input.platforms);
  if (platforms.length === 0) {
    throw new PostError('no_platforms', 'Select at least one platform');
  }

  // Idempotency: a repeated create with the same key returns the existing post.
  const key = input.idempotencyKey ?? randomUUID();
  const existing = await store.findPostByIdempotencyKey(key);
  if (existing) {
    return { post: existing };
  }

  const now = Date.now();
  const scheduledAt =
    input.mode === 'schedule'
      ? resolveScheduledAt(input)
      : null;

  const status: PostStatus = input.mode === 'schedule' ? 'scheduled' : 'publishing';

  const post: Post = {
    id: `post_${randomUUID().slice(0, 8)}`,
    clientId: input.clientId,
    authorId: input.authorId,
    body: input.text,
    title: input.title ?? null,
    status,
    scheduledAt,
    timezone: input.timezone ?? null,
    idempotencyKey: key,
    createdAt: now,
    updatedAt: now,
  };
  await store.createPost(post);

  // Media first, so the publish path can read public URLs.
  for (const m of input.media ?? []) {
    await attachMedia({ postId: post.id, url: m.url, type: m.type, width: m.width, height: m.height });
  }

  // One fan-out row per platform, resolving each to the client's account.
  for (const platform of platforms) {
    const account = await store.getAccount(input.clientId, platform);
    const target: PostTarget = {
      id: `tgt_${randomUUID().slice(0, 8)}`,
      postId: post.id,
      platform,
      accountId: account?.id ?? '',
      status: account && account.status === 'connected' ? 'pending' : 'skipped',
      platformPostId: null,
      error: account ? (account.status === 'connected' ? null : 'account_not_connected') : 'no_account',
      updatedAt: now,
    };
    await store.createTarget(target);
  }

  if (input.mode === 'now') {
    const outcome = await publishPost(post.id);
    const updated = await store.getPost(post.id);
    return { post: updated ?? post, outcome };
  }

  return { post };
}

function resolveScheduledAt(input: CreatePostInput): number {
  if (!input.date || !input.time) {
    throw new PostError('missing_schedule', 'Schedule mode requires date and time');
  }
  const tz = input.timezone || 'UTC';
  const at = zonedDateTimeToUtcMs(input.date, input.time, tz);
  if (at <= Date.now()) {
    throw new PostError('schedule_in_past', 'Scheduled time is in the past');
  }
  return at;
}

function dedupePlatforms(raw: string[]): Platform[] {
  const out: Platform[] = [];
  for (const p of raw) {
    if (isPlatform(p) && !out.includes(p)) out.push(p);
  }
  return out;
}

export async function listPosts(clientId: string, status?: PostStatus): Promise<Post[]> {
  const posts = await store.listPosts(clientId, status);
  // Queue/calendar order: scheduled time ascending, then creation time.
  return posts.sort((a, b) => (a.scheduledAt ?? a.createdAt) - (b.scheduledAt ?? b.createdAt));
}

/** A post plus its fan-out targets + media — what the queue/calendar render. */
export async function getPostDetail(postId: string) {
  const post = await store.getPost(postId);
  if (!post) return null;
  const [targets, media] = await Promise.all([store.listTargets(postId), store.listMedia(postId)]);
  return { post, targets, media };
}

export class PostError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'PostError';
  }
}

/**
 * Publish service — the core of the handoff (README §4.2). Given a persisted
 * post, it fans out ONE independent job per selected platform, in parallel,
 * each with its own error handling, and returns per-platform results so the UI
 * can show partial success ("posted to 3 of 4, X failed: rate-limited").
 *
 * Idempotency (README §5): each target is only published once. A retried run
 * (scheduler restart, manual retry) skips targets already `published`, so a
 * post never double-posts.
 */
import type { Platform, Post, PostTarget } from '../domain';
import { getAdapter } from '../platforms/registry';
import { PublishError, type PublishContent } from '../platforms/types';
import { validateForPlatform } from '../platforms/validate';
import { store } from '../store';
import { ensureValidCredentials } from './tokens';

export interface PlatformResult {
  platform: Platform;
  ok: boolean;
  platformPostId?: string;
  url?: string;
  error?: string;
  errorCode?: string;
}

export interface PublishOutcome {
  postId: string;
  status: Post['status'];
  results: PlatformResult[];
}

/** Build the adapter-facing content payload from a post + its media. */
async function buildContent(post: Post): Promise<PublishContent> {
  const media = await store.listMedia(post.id);
  return {
    body: post.body,
    title: post.title,
    link: extractLink(post.body),
    media: media.map((m) => ({ url: m.url, type: m.type, width: m.width, height: m.height })),
  };
}

/** Pinterest needs a destination link; pull the first URL out of the body. */
function extractLink(body: string): string | null {
  const m = body.match(/https?:\/\/\S+/);
  return m ? m[0] : null;
}

/**
 * Publish (or finish publishing) a post across all its targets. Safe to call
 * repeatedly — already-published targets are skipped.
 */
export async function publishPost(postId: string): Promise<PublishOutcome> {
  const post = await store.getPost(postId);
  if (!post) throw new Error(`Post ${postId} not found`);

  await store.updatePost(post.id, { status: 'publishing' });
  const targets = await store.listTargets(post.id);
  const content = await buildContent(post);

  const results = await Promise.all(targets.map((t) => publishTarget(post, t, content)));

  // Roll the post status up from its targets.
  const anyFailed = results.some((r) => !r.ok);
  const allFailed = results.every((r) => !r.ok);
  const status: Post['status'] = allFailed ? 'failed' : 'published';
  await store.updatePost(post.id, { status });

  // Note: partial success keeps status 'published' but individual targets carry
  // their own 'failed' state + error, which is what the per-platform UI reads.
  void anyFailed;
  return { postId: post.id, status, results };
}

async function publishTarget(
  post: Post,
  target: PostTarget,
  content: PublishContent,
): Promise<PlatformResult> {
  const platform = target.platform;

  // Idempotency: never re-publish a target that already succeeded.
  if (target.status === 'published' && target.platformPostId) {
    return { platform, ok: true, platformPostId: target.platformPostId };
  }

  try {
    // 1. Re-validate on the server (client can't be trusted).
    const issues = validateForPlatform(platform, content);
    if (issues.length) {
      throw new PublishError(issues.map((i) => i.message).join('; '), 'validation');
    }

    // 2. Resolve the account + ensure a valid (refreshed) token.
    const account = await store.getAccountById(target.accountId);
    if (!account || account.status === 'disconnected') {
      throw new PublishError('Account not connected', 'not_connected');
    }
    const creds = await ensureValidCredentials(account);
    if (!creds) throw new PublishError('No valid token for account', 'invalid_token');

    await store.updateTarget(target.id, { status: 'publishing', error: null });

    // 3. Hand off to the platform adapter.
    const result = await getAdapter(platform).publish({ account, creds, content });

    await store.updateTarget(target.id, {
      status: 'published',
      platformPostId: result.platformPostId,
      error: null,
    });
    return { platform, ok: true, platformPostId: result.platformPostId, url: result.url };
  } catch (e) {
    const code = e instanceof PublishError ? e.code : 'platform_error';
    const message = e instanceof Error ? e.message : String(e);
    await store.updateTarget(target.id, { status: 'failed', error: message });
    return { platform, ok: false, error: message, errorCode: code };
  }
}

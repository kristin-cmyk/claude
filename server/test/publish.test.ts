import { beforeEach, describe, expect, it } from 'vitest';
import { store } from '../src/store';
import { seed } from '../src/store/seed';
import { createPost } from '../src/services/posts';
import { publishPost } from '../src/services/publish';
import { runDuePosts } from '../src/scheduler/worker';

beforeEach(async () => {
  await seed(); // fresh in-memory store each test
});

function futureUtc(msAhead: number): { date: string; time: string; at: number } {
  const at = Date.now() + msAhead;
  const iso = new Date(at).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16), at };
}

describe('publish-now fan-out', () => {
  it('publishes to every connected, text-capable platform', async () => {
    // NSSC has Facebook + X connected; both allow text-only posts.
    const { post, outcome } = await createPost({
      clientId: 'nssc',
      authorId: 'user-kristin',
      text: 'Match day! Let’s go 16 Nike 🏐',
      platforms: ['facebook', 'x'],
      mode: 'now',
    });

    expect(outcome).toBeDefined();
    expect(post.status).toBe('published');
    expect(outcome!.results).toHaveLength(2);
    expect(outcome!.results.every((r) => r.ok)).toBe(true);
    expect(outcome!.results.every((r) => r.platformPostId)).toBeTruthy();
  });

  it('reports partial success (posted to 1 of 2, other rate-limited)', async () => {
    // Make NSSC's Facebook account deterministically fail (MockAdapter hook).
    const fb = await store.getAccount('nssc', 'facebook');
    await store.upsertAccount({ ...fb!, handle: '@nssc-fail-rate' });

    const { post, outcome } = await createPost({
      clientId: 'nssc',
      authorId: 'user-kristin',
      text: 'Two-platform post',
      platforms: ['facebook', 'x'],
      mode: 'now',
    });

    const byPlatform = Object.fromEntries(outcome!.results.map((r) => [r.platform, r]));
    expect(byPlatform.facebook!.ok).toBe(false);
    expect(byPlatform.facebook!.errorCode).toBe('rate_limited');
    expect(byPlatform.x!.ok).toBe(true);
    // Not all failed → post is published; the failed target carries its error.
    expect(post.status).toBe('published');

    const targets = await store.listTargets(post.id);
    expect(targets.find((t) => t.platform === 'facebook')!.status).toBe('failed');
    expect(targets.find((t) => t.platform === 'x')!.status).toBe('published');
  });

  it('fails Instagram with no media but succeeds with an image', async () => {
    const noMedia = await createPost({
      clientId: 'nssc',
      authorId: 'user-kristin',
      text: 'No image here',
      platforms: ['instagram'],
      mode: 'now',
    });
    expect(noMedia.outcome!.results[0]!.ok).toBe(false);
    expect(noMedia.outcome!.results[0]!.errorCode).toBe('validation');
    expect(noMedia.post.status).toBe('failed');

    const withImage = await createPost({
      clientId: 'nssc',
      authorId: 'user-kristin',
      text: 'With an image',
      platforms: ['instagram'],
      media: [{ url: 'https://cdn.test/photo.jpg', type: 'image' }],
      mode: 'now',
    });
    expect(withImage.outcome!.results[0]!.ok).toBe(true);
    expect(withImage.post.status).toBe('published');
  });

  it('skips platforms the client has not connected', async () => {
    // NSSC has not connected LinkedIn.
    const { outcome } = await createPost({
      clientId: 'nssc',
      authorId: 'user-kristin',
      text: 'Going to linkedin too?',
      platforms: ['facebook', 'linkedin'],
      mode: 'now',
    });
    const li = outcome!.results.find((r) => r.platform === 'linkedin');
    expect(li!.ok).toBe(false);
    expect(li!.errorCode).toBe('not_connected');
  });
});

describe('scheduling', () => {
  it('does not publish immediately and is picked up when due', async () => {
    const { date, time, at } = futureUtc(60 * 60 * 1000); // 1h ahead
    const { post } = await createPost({
      clientId: 'nssc',
      authorId: 'user-kristin',
      text: 'Scheduled post',
      platforms: ['facebook'],
      mode: 'schedule',
      date,
      time,
      timezone: 'UTC',
    });

    expect(post.status).toBe('scheduled');
    expect(post.scheduledAt).toBeGreaterThan(Date.now());

    // Not due yet.
    expect(await runDuePosts(Date.now())).not.toContain(post.id);

    // Now due.
    const processed = await runDuePosts(at + 1000);
    expect(processed).toContain(post.id);

    const updated = await store.getPost(post.id);
    expect(updated!.status).toBe('published');
  });

  it('rejects scheduling in the past', async () => {
    await expect(
      createPost({
        clientId: 'nssc',
        authorId: 'user-kristin',
        text: 'Too late',
        platforms: ['facebook'],
        mode: 'schedule',
        date: '2020-01-01',
        time: '09:00',
        timezone: 'UTC',
      }),
    ).rejects.toThrow();
  });
});

describe('idempotency', () => {
  it('re-publishing a post does not change platform post ids (no double-post)', async () => {
    const { post } = await createPost({
      clientId: 'nssc',
      authorId: 'user-kristin',
      text: 'Idempotent post',
      platforms: ['facebook', 'x'],
      mode: 'now',
    });
    const first = await store.listTargets(post.id);
    const firstIds = first.map((t) => t.platformPostId);

    await publishPost(post.id); // run the publish path again
    const second = await store.listTargets(post.id);
    expect(second.map((t) => t.platformPostId)).toEqual(firstIds);
  });

  it('the same idempotency key returns the same post', async () => {
    const args = {
      clientId: 'nssc',
      authorId: 'user-kristin',
      text: 'Once only',
      platforms: ['facebook'] as string[],
      mode: 'now' as const,
      idempotencyKey: 'fixed-key-123',
    };
    const a = await createPost(args);
    const b = await createPost(args);
    expect(b.post.id).toBe(a.post.id);
  });
});

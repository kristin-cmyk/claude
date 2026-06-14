/**
 * Scheduler worker (README §4.3, §5). Wakes on an interval, finds scheduled
 * posts whose UTC time has arrived, and runs the SAME publish path as
 * publish-now — flipping each post to `published` or `failed`.
 *
 * This in-process poller is deliberately simple and is the seam where a
 * production deployment swaps in a managed job queue (BullMQ / Cloud Tasks /
 * Temporal) for reliability, retries, and horizontal scale. The publish path is
 * idempotent (see publish.ts), so at-least-once delivery never double-posts.
 */
import { config } from '../config';
import { publishPost } from '../services/publish';
import { refreshAllTokens } from '../services/tokens';
import { store } from '../store';

let timer: ReturnType<typeof setInterval> | null = null;
let running = false;

/** Claim and publish every due post once. Returns the post ids processed. */
export async function runDuePosts(now = Date.now()): Promise<string[]> {
  const due = await store.listDuePosts(now);
  const processed: string[] = [];
  for (const post of due) {
    // Claim the post so a second tick (or instance) won't grab it.
    const claimed = await store.updatePost(post.id, { status: 'publishing' });
    if (claimed.status !== 'publishing') continue;
    try {
      await publishPost(post.id);
    } catch {
      await store.updatePost(post.id, { status: 'failed' });
    }
    processed.push(post.id);
  }
  return processed;
}

/** Start the periodic scheduler + token-refresh loop. */
export function startScheduler(): void {
  if (timer) return;
  const tick = async () => {
    if (running) return; // skip overlapping ticks
    running = true;
    try {
      await runDuePosts();
    } catch (e) {
      console.error('[scheduler] tick failed', e);
    } finally {
      running = false;
    }
  };
  timer = setInterval(tick, config.scheduler.tickMs);
  console.log(`[scheduler] started, tick=${config.scheduler.tickMs}ms`);

  // Refresh short-lived tokens hourly so they never lapse between publishes.
  setInterval(() => {
    refreshAllTokens().catch((e) => console.error('[scheduler] token refresh failed', e));
  }, 60 * 60 * 1000);
}

export function stopScheduler(): void {
  if (timer) clearInterval(timer);
  timer = null;
}

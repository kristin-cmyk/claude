// Schedule — calendar + queue reading REAL posts from the API (handoff §4.3),
// replacing the prototype's mock POSTS array.
import { useState } from 'react';
import { Icon, PlatformIcon } from '../components/Icon';
import { PLATFORM_META } from '../lib/platforms';
import type { PostListItem } from '../api/client';
import { usePosts } from '../api/hooks';

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

interface Placed extends PostListItem {
  when: Date;
}

function place(posts: PostListItem[]): Placed[] {
  return posts.map((p) => ({ ...p, when: new Date(p.scheduledAt ?? p.createdAt) }));
}

function timeLabel(d: Date): string {
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

const STATUS_COLOR: Record<string, string> = {
  scheduled: 'var(--brand)',
  published: 'var(--pos)',
  failed: 'var(--neg)',
  draft: 'var(--ink-3)',
  publishing: 'var(--lime)',
};

export function Schedule({ clientId, defaultView = 'calendar' }: { clientId: string; defaultView?: 'calendar' | 'queue' }) {
  const { data: posts = [], isLoading } = usePosts(clientId);
  const [view, setView] = useState<'calendar' | 'queue'>(defaultView);
  const today = new Date();
  const [ym, setYm] = useState<{ y: number; m: number }>({ y: today.getFullYear(), m: today.getMonth() });

  const placed = place(posts);
  const scheduled = posts.filter((p) => p.status === 'scheduled').length;
  const drafts = posts.filter((p) => p.status === 'draft').length;

  return (
    <div className="page stagger">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20, gap: 14, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: '-.5px', display: 'flex', alignItems: 'center', gap: 10 }}>
            {MONTHS[ym.m]} {ym.y} <span className="scribble" style={{ fontSize: 18 }}>{scheduled} lined up ✨</span>
          </h2>
          <div style={{ fontSize: 13.5, color: 'var(--ink-2)', marginTop: 2 }}>
            {scheduled} scheduled · {drafts} drafts
          </div>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button className="icon-btn" onClick={() => setYm(shiftMonth(ym, -1))}><Icon name="chevL" size={18} /></button>
          <button className="btn btn-soft btn-sm" onClick={() => setYm({ y: today.getFullYear(), m: today.getMonth() })}>Today</button>
          <button className="icon-btn" onClick={() => setYm(shiftMonth(ym, 1))}><Icon name="chevR" size={18} /></button>
        </div>
        <div style={{ display: 'inline-flex', background: 'var(--surface-3)', borderRadius: 11, padding: 3, gap: 2 }}>
          {(['calendar', 'queue'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{ border: 'none', cursor: 'pointer', font: 'inherit', fontWeight: 600, fontSize: 13, padding: '7px 14px', borderRadius: 9, background: view === v ? 'var(--surface)' : 'transparent', color: view === v ? 'var(--ink-1)' : 'var(--ink-3)', boxShadow: view === v ? 'var(--shadow-sm)' : 'none', display: 'flex', alignItems: 'center', gap: 6, textTransform: 'capitalize' }}
            >
              <Icon name={v === 'calendar' ? 'calendar' : 'layers'} size={15} />
              {v}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="card card-pad" style={{ textAlign: 'center', color: 'var(--ink-3)' }}>Loading…</div>
      ) : posts.length === 0 ? (
        <div className="card card-pad" style={{ textAlign: 'center', padding: '54px 24px', color: 'var(--ink-3)' }}>
          <Icon name="calendar" size={34} />
          <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink-2)', marginTop: 12 }}>Nothing scheduled yet</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>Create this client’s first post to fill the calendar.</div>
        </div>
      ) : view === 'calendar' ? (
        <CalendarView posts={placed} ym={ym} today={today} />
      ) : (
        <QueueView posts={placed} />
      )}
    </div>
  );
}

function shiftMonth(ym: { y: number; m: number }, delta: number): { y: number; m: number } {
  const d = new Date(ym.y, ym.m + delta, 1);
  return { y: d.getFullYear(), m: d.getMonth() };
}

function PostChip({ post }: { post: Placed }) {
  const main = post.platforms[0];
  const color = post.status === 'draft' ? 'var(--ink-3)' : STATUS_COLOR[post.status] ?? 'var(--brand)';
  return (
    <div className="post-chip" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 6px', borderRadius: 9, background: 'var(--surface-2)', border: '1px solid var(--line)', borderLeft: `3px solid ${color}`, cursor: 'pointer' }}>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--ink-3)', lineHeight: 1.1 }}>{timeLabel(post.when)}</div>
        <div style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--ink-1)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{post.body}</div>
      </div>
      <div style={{ display: 'flex', marginLeft: 2 }}>
        {post.platforms.slice(0, 3).map((p, i) => (
          <span key={p} style={{ marginLeft: i ? -7 : 0 }}>{main ? <PlatformIcon platform={p} size={18} ring /> : null}</span>
        ))}
      </div>
    </div>
  );
}

function CalendarView({ posts, ym, today }: { posts: Placed[]; ym: { y: number; m: number }; today: Date }) {
  const first = new Date(ym.y, ym.m, 1);
  const startDow = first.getDay();
  const daysInMonth = new Date(ym.y, ym.m + 1, 0).getDate();
  const byDate: Record<number, Placed[]> = {};
  posts.forEach((p) => {
    if (p.when.getFullYear() === ym.y && p.when.getMonth() === ym.m) {
      (byDate[p.when.getDate()] ||= []).push(p);
    }
  });
  Object.values(byDate).forEach((arr) => arr.sort((a, b) => a.when.getTime() - b.when.getTime()));

  const cells: (number | null)[] = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7) cells.push(null);

  const isTodayMonth = today.getFullYear() === ym.y && today.getMonth() === ym.m;

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', borderBottom: '1px solid var(--line)' }}>
        {DOW.map((d) => (
          <div key={d} style={{ padding: '12px 14px', fontSize: 11.5, fontWeight: 600, color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '.05em' }}>{d}</div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)' }}>
        {cells.map((d, i) => {
          const dayPosts = d ? byDate[d] ?? [] : [];
          const isToday = isTodayMonth && d === today.getDate();
          return (
            <div key={i} style={{ minHeight: 124, borderRight: i % 7 !== 6 ? '1px solid var(--line)' : 'none', borderBottom: '1px solid var(--line)', padding: 8, background: d ? 'var(--surface)' : 'var(--surface-2)', display: 'flex', flexDirection: 'column', gap: 5 }}>
              {d && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 1 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600, width: 23, height: 23, borderRadius: '50%', display: 'grid', placeItems: 'center', background: isToday ? 'var(--brand)' : 'transparent', color: isToday ? '#18141F' : 'var(--ink-2)' }}>{d}</span>
                  {dayPosts.length > 0 && <span style={{ fontSize: 10.5, color: 'var(--ink-3)', fontWeight: 600 }}>{dayPosts.length} post{dayPosts.length > 1 ? 's' : ''}</span>}
                </div>
              )}
              {dayPosts.map((p) => (
                <PostChip key={p.id} post={p} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function QueueView({ posts }: { posts: Placed[] }) {
  const byDate: Record<string, Placed[]> = {};
  posts
    .filter((p) => p.status === 'scheduled')
    .forEach((p) => {
      const key = p.when.toISOString().slice(0, 10);
      (byDate[key] ||= []).push(p);
    });
  const dates = Object.keys(byDate).sort();
  dates.forEach((d) => byDate[d]!.sort((a, b) => a.when.getTime() - b.when.getTime()));

  if (dates.length === 0) {
    return <div className="card card-pad" style={{ textAlign: 'center', color: 'var(--ink-3)' }}>No scheduled posts in the queue.</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {dates.map((ds) => {
        const items = byDate[ds]!;
        const d = items[0]!.when;
        return (
          <div key={ds}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 11 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-.5px' }}>{DOW[d.getDay()]} {d.getDate()}</span>
                <span style={{ fontSize: 13, color: 'var(--ink-3)', fontWeight: 500 }}>{MONTHS[d.getMonth()]!.slice(0, 3)}</span>
              </div>
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
              <span style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 500 }}>{items.length} scheduled</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {items.map((p) => (
                <div key={p.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 14 }}>
                  <div style={{ textAlign: 'center', flex: 'none', width: 62 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-.3px' }}>{timeLabel(p.when).split(' ')[0]}</div>
                    <div style={{ fontSize: 11, color: 'var(--ink-3)', fontWeight: 600 }}>{timeLabel(p.when).split(' ')[1]}</div>
                  </div>
                  <div style={{ width: 1, height: 44, background: 'var(--line)' }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 3 }}>
                      <span className="chip" style={{ fontSize: 10.5, padding: '2px 8px', textTransform: 'capitalize' }}>{p.status}</span>
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 500, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.body}</div>
                  </div>
                  <div style={{ display: 'flex', flex: 'none' }}>
                    {p.platforms.map((pl, i) => (
                      <span key={pl} style={{ marginLeft: i ? -8 : 0 }}>
                        <PlatformIcon platform={pl} size={28} ring />
                      </span>
                    ))}
                  </div>
                  <span title={PLATFORM_META[p.platforms[0] ?? 'x'].label} />
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Composer — the screen whose primary buttons were inert in the prototype.
// "Publish now" / "Schedule post" now hit POST /clients/:id/posts and render the
// per-platform results the engine returns (handoff §4.2/§4.3).
import { useMemo, useRef, useState } from 'react';
import { Icon, PlatformIcon } from '../components/Icon';
import { PLATFORM_META, PLATFORM_ORDER, PLATFORM_RULES, type Platform } from '../lib/platforms';
import type { AccountView, ClientWithAccounts, PlatformResult } from '../api/client';
import { useCreatePost } from '../api/hooks';
import { PlatformPreview } from '../previews/Previews';

const SAMPLE_IMAGE = 'https://picsum.photos/seed/corecast/1080/1080';
const SAMPLE_VIDEO = 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

type Media = { url: string; type: 'image' | 'video' } | null;

export function Composer({ client, onManage }: { client: ClientWithAccounts; onManage: () => void }) {
  const ordered = PLATFORM_ORDER.map((p) => client.accounts.find((a) => a.platform === p)).filter(
    (a): a is AccountView => Boolean(a),
  );
  const connectedPlatforms = ordered.filter((a) => a.connected).map((a) => a.platform);

  const [selected, setSelected] = useState<Platform[]>(connectedPlatforms.slice(0, 3));
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [media, setMedia] = useState<Media>(null);
  const [previewTab, setPreviewTab] = useState<Platform>(connectedPlatforms[0] ?? 'instagram');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('09:30');
  const [mode, setMode] = useState<'schedule' | 'now'>('schedule');
  const [results, setResults] = useState<PlatformResult[] | null>(null);
  const [scheduledMsg, setScheduledMsg] = useState<string | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  const createPost = useCreatePost(client.id);

  const activePreview: Platform = selected.includes(previewTab) ? previewTab : (selected[0] ?? 'instagram');
  const rules = PLATFORM_RULES[activePreview];
  const counted = rules.charLimitField === 'title' ? title : text;
  const over = [...counted].length > rules.charLimit;
  const showTitle = selected.includes('youtube');

  const toggle = (p: Platform) =>
    setSelected((s) => (s.includes(p) ? s.filter((x) => x !== p) : [...s, p]));
  const insert = (str: string) => {
    setText((t) => t + str);
    taRef.current?.focus();
  };

  const slug = useMemo(() => client.name.toLowerCase().replace(/[^a-z0-9]/g, ''), [client.name]);
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  async function submit() {
    setResults(null);
    setScheduledMsg(null);
    try {
      const res = await createPost.mutateAsync({
        text,
        title: showTitle ? title : null,
        platforms: selected,
        media: media ? [media] : [],
        mode,
        date,
        time,
        timezone,
      });
      if (mode === 'now') {
        setResults(res.results);
      } else {
        const when = new Date(`${date}T${time}`);
        setScheduledMsg(`Scheduled for ${when.toLocaleString()} (${timezone}).`);
      }
    } catch (e) {
      setResults([{ platform: selected[0] ?? 'x', ok: false, error: e instanceof Error ? e.message : String(e) }]);
    }
  }

  const previewClient = { name: client.name, initials: client.initials, color: client.color, accounts: client.accounts };

  return (
    <div className="page stagger" style={{ maxWidth: 1320 }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20, gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: '-.5px' }}>Create a post</h2>
          <div style={{ fontSize: 13.5, color: 'var(--ink-2)', marginTop: 2 }}>
            Publishing as <b style={{ color: 'var(--ink-1)' }}>{client.name}</b> ✦
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 0.82fr', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* editor */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="card-pad" style={{ paddingBottom: 14 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-2)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                Publish to <span className="chip chip-pink">{selected.length} selected</span>
              </div>
              <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
                {ordered.map((a) => (
                  <AccountToggle key={a.platform} acc={a} active={selected.includes(a.platform)} onToggle={() => toggle(a.platform)} onConnect={onManage} />
                ))}
              </div>
            </div>
            <hr className="divider" />
            <div className="card-pad" style={{ flex: 1 }}>
              {showTitle && (
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="YouTube video title (max 100 chars)"
                  style={{ width: '100%', border: 'none', outline: 'none', font: 'inherit', fontSize: 16, fontWeight: 600, color: 'var(--ink-1)', background: 'transparent', marginBottom: 10 }}
                />
              )}
              <textarea
                ref={taRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write your post… ✍️"
                style={{ width: '100%', minHeight: 150, border: 'none', outline: 'none', resize: 'vertical', font: 'inherit', fontSize: 15.5, lineHeight: 1.55, color: 'var(--ink-1)', background: 'transparent' }}
              />
              <div style={{ display: 'flex', gap: 10, marginTop: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                {media && (
                  <div style={{ position: 'relative' }}>
                    <div style={{ width: 88, height: 88, borderRadius: 12, background: `#000 center/cover no-repeat url("${media.url}")`, display: 'grid', placeItems: 'end start' }}>
                      <span className="chip" style={{ margin: 5, fontSize: 10, padding: '1px 6px', background: 'rgba(0,0,0,.6)', color: '#fff' }}>{media.type}</span>
                    </div>
                    <button
                      onClick={() => setMedia(null)}
                      style={{ position: 'absolute', top: -7, right: -7, width: 22, height: 22, borderRadius: '50%', background: 'var(--ink)', color: '#fff', border: '2px solid var(--surface)', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
                    >
                      <Icon name="plus" size={12} stroke={3} style={{ transform: 'rotate(45deg)' }} />
                    </button>
                  </div>
                )}
                <button onClick={() => setMedia({ url: SAMPLE_IMAGE, type: 'image' })} className="btn btn-soft btn-sm">
                  <Icon name="image" size={15} /> Add image
                </button>
                <button onClick={() => setMedia({ url: SAMPLE_VIDEO, type: 'video' })} className="btn btn-soft btn-sm">
                  <Icon name="play" size={14} /> Add video
                </button>
              </div>
            </div>
            <hr className="divider" />
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '11px 16px' }}>
              {([['smile', ' 😊'], ['hash', ` #${slug}`], ['link', ` ${slug}.com`]] as const).map(([ic, str]) => (
                <button key={ic} className="icon-btn" style={{ width: 36, height: 36, border: 'none', background: 'transparent' }} onClick={() => insert(str)}>
                  <Icon name={ic} size={18} />
                </button>
              ))}
              <div style={{ flex: 1 }} />
              <span style={{ fontSize: 12.5, fontWeight: 600, color: over ? 'var(--neg)' : 'var(--ink-3)' }}>
                {[...counted].length} / {rules.charLimit}
                <span style={{ fontWeight: 500, color: 'var(--ink-3)', marginLeft: 4 }}>· {PLATFORM_META[activePreview].label}</span>
              </span>
            </div>
          </div>

          {/* schedule bar */}
          <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div style={{ display: 'inline-flex', background: 'var(--surface-3)', borderRadius: 11, padding: 3 }}>
              {([['schedule', 'Schedule'], ['now', 'Post now']] as const).map(([v, l]) => (
                <button
                  key={v}
                  onClick={() => setMode(v)}
                  style={{ border: 'none', cursor: 'pointer', font: 'inherit', fontWeight: 600, fontSize: 13, padding: '8px 15px', borderRadius: 9, background: mode === v ? 'var(--surface)' : 'transparent', color: mode === v ? 'var(--ink-1)' : 'var(--ink-3)', boxShadow: mode === v ? 'var(--shadow-sm)' : 'none' }}
                >
                  {l}
                </button>
              ))}
            </div>
            {mode === 'schedule' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="field">
                  <Icon name="calendar" size={16} style={{ color: 'var(--ink-3)' }} />
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </span>
                <span className="field">
                  <Icon name="clock" size={16} style={{ color: 'var(--ink-3)' }} />
                  <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
                </span>
                <button className="chip chip-lime" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setTime('09:30')}>
                  <Icon name="sparkle" size={12} fill /> Best time 9:30 AM
                </button>
              </div>
            )}
            <div style={{ flex: 1 }} />
            <button
              className="btn btn-primary btn-lg"
              disabled={createPost.isPending || selected.length === 0}
              onClick={submit}
            >
              <Icon name={mode === 'now' ? 'send' : 'calendar'} size={16} />
              {createPost.isPending ? 'Working…' : mode === 'now' ? 'Publish now' : 'Schedule post'}
            </button>
          </div>

          {scheduledMsg && (
            <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--pos-soft)', border: 'none' }}>
              <Icon name="checkCircle" size={20} style={{ color: 'var(--pos)' }} />
              <span style={{ fontSize: 13.5, fontWeight: 600 }}>{scheduledMsg}</span>
            </div>
          )}

          {results && <ResultsCard results={results} />}
        </div>

        {/* preview */}
        <div style={{ position: 'sticky', top: 0 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--surface-2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '13px 16px', borderBottom: '1px solid var(--line)', background: 'var(--surface)' }}>
              <Icon name="eye" size={16} style={{ color: 'var(--ink-2)' }} />
              <span style={{ fontWeight: 600, fontSize: 13.5 }}>Live preview</span>
              <div style={{ flex: 1 }} />
              <div style={{ display: 'flex', gap: 5 }}>
                {(selected.length ? selected : (['instagram'] as Platform[])).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPreviewTab(p)}
                    title={PLATFORM_META[p].label}
                    style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 2, borderRadius: '50%', outline: activePreview === p ? '2px solid var(--brand)' : '2px solid transparent', outlineOffset: 1, opacity: activePreview === p ? 1 : 0.5 }}
                  >
                    <PlatformIcon platform={p} size={30} />
                  </button>
                ))}
              </div>
            </div>
            <div className="scroll-area" style={{ padding: '26px 20px', display: 'grid', placeItems: 'start center', minHeight: 480 }}>
              {selected.length ? (
                <div className="fade-in" key={activePreview} style={{ width: '100%' }}>
                  <PlatformPreview platform={activePreview} text={showTitle && activePreview === 'youtube' ? title : text} img={media?.url ?? null} client={previewClient} />
                </div>
              ) : (
                <div style={{ color: 'var(--ink-3)', textAlign: 'center', marginTop: 40 }}>
                  <Icon name="layers" size={32} />
                  <div style={{ marginTop: 8, fontSize: 13 }}>Select a platform to preview</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AccountToggle({ acc, active, onToggle, onConnect }: { acc: AccountView; active: boolean; onToggle: () => void; onConnect: () => void }) {
  const meta = PLATFORM_META[acc.platform];
  if (!acc.connected) {
    return (
      <button
        onClick={onConnect}
        title={'Connect ' + meta.label}
        style={{ border: '2px dashed var(--line-2)', background: 'var(--surface-2)', borderRadius: 13, padding: '7px 11px 7px 7px', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', position: 'relative' }}
      >
        <span style={{ opacity: 0.4, filter: 'grayscale(1)' }}>
          <PlatformIcon platform={acc.platform} size={28} />
        </span>
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-2)', lineHeight: 1.1 }}>{meta.label}</div>
          <div style={{ fontSize: 10.5, color: 'var(--brand)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
            <Icon name="link" size={10} /> Connect
          </div>
        </div>
      </button>
    );
  }
  return (
    <button
      onClick={onToggle}
      title={acc.handle}
      style={{ border: active ? '2px solid var(--brand)' : '2px solid var(--line)', background: active ? 'var(--brand-soft)' : 'var(--surface)', borderRadius: 13, padding: '7px 11px 7px 7px', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', position: 'relative' }}
    >
      <span style={{ opacity: active ? 1 : 0.55 }}>
        <PlatformIcon platform={acc.platform} size={28} />
      </span>
      <div style={{ textAlign: 'left' }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-1)', lineHeight: 1.1 }}>{meta.label}</div>
        <div style={{ fontSize: 10.5, color: 'var(--ink-3)' }}>{acc.handle}</div>
      </div>
      {active && (
        <span style={{ position: 'absolute', top: -7, right: -7, width: 19, height: 19, borderRadius: '50%', background: 'var(--brand)', display: 'grid', placeItems: 'center', border: '2px solid var(--surface)' }}>
          <Icon name="check" size={11} stroke={3} style={{ color: '#fff' }} />
        </span>
      )}
    </button>
  );
}

function ResultsCard({ results }: { results: PlatformResult[] }) {
  const okCount = results.filter((r) => r.ok).length;
  return (
    <div className="card card-pad">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <span style={{ fontWeight: 700, fontSize: 15 }}>
          Posted to {okCount} of {results.length}
        </span>
        {okCount < results.length && <span className="chip chip-red">{results.length - okCount} failed</span>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {results.map((r) => (
          <div key={r.platform} style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <PlatformIcon platform={r.platform} size={28} />
            <span style={{ fontSize: 13.5, fontWeight: 600, minWidth: 90 }}>{PLATFORM_META[r.platform].label}</span>
            {r.ok ? (
              <span className="chip chip-green" style={{ fontSize: 11 }}>
                <Icon name="check" size={12} stroke={3} /> {r.platformPostId}
              </span>
            ) : (
              <span className="chip chip-red" style={{ fontSize: 11 }}>
                {r.errorCode ?? 'error'}: {r.error}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

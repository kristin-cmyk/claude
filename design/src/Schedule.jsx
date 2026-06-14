/* Schedule.jsx — calendar grid + queue list (two views) */
const { Icon, PlatformIcon, PLATFORMS, clientPosts, IMG_SWATCHES, SegTabs, Swatch } = window;

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DOW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function timeLabel(t) {
  let [h, m] = t.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
  return `${h}:${String(m).padStart(2,'0')} ${ap}`;
}

function PostChip({ post, compact }) {
  const main = post.platforms[0];
  return (
    <div className="post-chip" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: compact ? '4px 6px' : '6px 8px',
      borderRadius: 9, background: 'var(--surface-2)', border: '1px solid var(--line)', cursor: 'pointer',
      borderLeft: `3px solid ${post.status==='draft' ? 'var(--ink-3)' : PLATFORMS[main].color === '#18141F' ? 'var(--brand)' : PLATFORMS[main].color}` }}>
      {post.img ? <Swatch img={post.img} style={{ width: 22, height: 22, borderRadius: 6, flex: 'none' }} />
                : <span style={{ width: 22, height: 22, borderRadius: 6, background: 'var(--surface-3)', display: 'grid', placeItems: 'center', flex: 'none', color: 'var(--ink-3)' }}><Icon name="edit" size={12} /></span>}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--ink-3)', lineHeight: 1.1 }}>{timeLabel(post.time)}</div>
        <div style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--ink-1)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{post.text}</div>
      </div>
      <div style={{ display: 'flex', marginLeft: 2 }}>
        {post.platforms.slice(0,3).map((p,i) => <span key={p} style={{ marginLeft: i?-7:0 }}><PlatformIcon platform={p} size={18} ring /></span>)}
      </div>
    </div>
  );
}

function CalendarView({ posts }) {
  const year = 2026, month = 5; // June
  const first = new Date(year, month, 1);
  const startDow = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = 13;
  const byDate = {};
  posts.forEach(p => { const d = Number(p.date.split('-')[2]); (byDate[d] = byDate[d] || []).push(p); });
  Object.values(byDate).forEach(arr => arr.sort((a,b)=>a.time.localeCompare(b.time)));

  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7) cells.push(null);

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', borderBottom: '1px solid var(--line)' }}>
        {DOW.map(d => <div key={d} style={{ padding: '12px 14px', fontSize: 11.5, fontWeight: 600, color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '.05em' }}>{d}</div>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)' }}>
        {cells.map((d, i) => {
          const posts = d ? (byDate[d] || []) : [];
          const isToday = d === today;
          return (
            <div key={i} style={{ minHeight: 124, borderRight: (i%7!==6) ? '1px solid var(--line)' : 'none',
              borderBottom: '1px solid var(--line)', padding: 8, background: d ? 'var(--surface)' : 'var(--surface-2)',
              display: 'flex', flexDirection: 'column', gap: 5 }}>
              {d && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 1 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600, width: 23, height: 23, borderRadius: '50%',
                    display: 'grid', placeItems: 'center', background: isToday ? 'var(--brand)' : 'transparent',
                    color: isToday ? '#18141F' : 'var(--ink-2)' }}>{d}</span>
                  {posts.length > 0 && <span style={{ fontSize: 10.5, color: 'var(--ink-3)', fontWeight: 600 }}>{posts.length} post{posts.length>1?'s':''}</span>}
                  <button className="add-day" style={{ marginLeft: 'auto', width: 20, height: 20, borderRadius: 6, border: '1px solid var(--line)',
                    background: 'var(--surface)', color: 'var(--ink-3)', cursor: 'pointer', display: 'grid', placeItems: 'center', opacity: 0 }}><Icon name="plus" size={12} /></button>
                </div>
              )}
              {posts.map(p => <PostChip key={p.id} post={p} compact />)}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function QueueView({ posts }) {
  const byDate = {};
  posts.filter(p => p.status === 'scheduled').forEach(p => { (byDate[p.date] = byDate[p.date] || []).push(p); });
  const dates = Object.keys(byDate).sort();
  dates.forEach(d => byDate[d].sort((a,b)=>a.time.localeCompare(b.time)));

  const fmtDay = (ds) => {
    const [y,m,d] = ds.split('-').map(Number);
    const dt = new Date(y, m-1, d);
    const isToday = ds === '2026-06-13';
    const isTmrw = ds === '2026-06-14';
    return { big: d, dow: DOW[dt.getDay()], mon: MONTHS[m-1].slice(0,3), tag: isToday ? 'Today' : isTmrw ? 'Tomorrow' : '' };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {dates.map(ds => {
        const info = fmtDay(ds);
        return (
          <div key={ds}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 11 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-.5px' }}>{info.dow} {info.big}</span>
                <span style={{ fontSize: 13, color: 'var(--ink-3)', fontWeight: 500 }}>{info.mon}</span>
                {info.tag && <span className="chip chip-pink" style={{ fontSize: 11 }}>{info.tag}</span>}
              </div>
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
              <span style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 500 }}>{byDate[ds].length} scheduled</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {byDate[ds].map(p => (
                <div key={p.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 14 }}>
                  <div style={{ textAlign: 'center', flex: 'none', width: 62 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-.3px' }}>{timeLabel(p.time).split(' ')[0]}</div>
                    <div style={{ fontSize: 11, color: 'var(--ink-3)', fontWeight: 600 }}>{timeLabel(p.time).split(' ')[1]}</div>
                  </div>
                  <div style={{ width: 1, height: 44, background: 'var(--line)' }} />
                  {p.img ? <Swatch img={p.img} style={{ width: 52, height: 52, borderRadius: 11, flex: 'none' }} />
                         : <span style={{ width: 52, height: 52, borderRadius: 11, background: 'var(--surface-3)', display: 'grid', placeItems: 'center', flex: 'none', color: 'var(--ink-3)' }}><Icon name="edit" size={18} /></span>}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 3 }}>
                      <span className="chip" style={{ fontSize: 10.5, padding: '2px 8px' }}>{p.label}</span>
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 500, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.text}</div>
                  </div>
                  <div style={{ display: 'flex', flex: 'none' }}>
                    {p.platforms.map((pl,i) => <span key={pl} style={{ marginLeft: i?-8:0 }}><PlatformIcon platform={pl} size={28} ring /></span>)}
                  </div>
                  <button className="icon-btn" style={{ border: 'none', background: 'transparent' }}><Icon name="more" size={18} /></button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Schedule({ defaultView = 'calendar', client }) {
  const [view, setView] = React.useState(defaultView);
  React.useEffect(() => { setView(defaultView); }, [defaultView]);
  const posts = clientPosts(client);
  const scheduled = posts.filter(p=>p.status==='scheduled').length;
  const drafts = posts.filter(p=>p.status==='draft').length;

  return (
    <div className="page stagger">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20, gap: 14, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: '-.5px', display: 'flex', alignItems: 'center', gap: 10 }}>
            June 2026 <span className="scribble" style={{ fontSize: 18 }}>{scheduled} lined up ✨</span>
          </h2>
          <div style={{ fontSize: 13.5, color: 'var(--ink-2)', marginTop: 2 }}>{scheduled} scheduled · {drafts} drafts</div>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button className="icon-btn"><Icon name="chevL" size={18} /></button>
          <button className="btn btn-soft btn-sm">Today</button>
          <button className="icon-btn"><Icon name="chevR" size={18} /></button>
        </div>
        <SegTabs value={view} onChange={setView} tabs={[{value:'calendar',label:'Calendar',icon:'calendar'},{value:'queue',label:'Queue',icon:'layers'}]} />
        <button className="btn btn-primary"><Icon name="plus" size={16} stroke={2.5} /> New post</button>
      </div>
      {posts.length === 0 ? (
        <div className="card card-pad" style={{ textAlign: 'center', padding: '54px 24px', color: 'var(--ink-3)' }}>
          <Icon name="calendar" size={34} />
          <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink-2)', marginTop: 12 }}>Nothing scheduled yet</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>Create this client&rsquo;s first post to fill the calendar.</div>
        </div>
      ) : view === 'calendar' ? <CalendarView posts={posts} /> : <QueueView posts={posts} />}
    </div>
  );
}

Object.assign(window, { Schedule });

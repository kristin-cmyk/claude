/* Composer.jsx — compose & schedule with multi-platform preview */
const { Icon, PlatformIcon, PLATFORMS, PLATFORM_ORDER, IMG_SWATCHES,
        PlatformPreview, BEST_TIMES, Swatch, AI_CAPTIONS, clientContent } = window;

function to24(t) { const m = t.match(/(\d+):(\d+)\s*(AM|PM)/i); if (!m) return '09:30'; let h = +m[1] % 12; if (/PM/i.test(m[3])) h += 12; return String(h).padStart(2,'0') + ':' + m[2]; }

const CHAR_LIMITS = { x: 280, instagram: 2200, linkedin: 3000, facebook: 5000, tiktok: 2200, youtube: 100, pinterest: 500 };

function AccountToggle({ acc, active, onToggle, onConnect }) {
  const platform = acc.platform;
  if (!acc.connected) {
    return (
      <button onClick={onConnect} title={'Connect ' + PLATFORMS[platform].label}
        style={{ border: '2px dashed var(--line-2)', background: 'var(--surface-2)', borderRadius: 13,
          padding: '7px 11px 7px 7px', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', transition: 'all .15s', position: 'relative' }}>
        <span style={{ opacity: 0.4, filter: 'grayscale(1)' }}><PlatformIcon platform={platform} size={28} /></span>
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-2)', lineHeight: 1.1 }}>{PLATFORMS[platform].label}</div>
          <div style={{ fontSize: 10.5, color: 'var(--brand)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}><Icon name="link" size={10} /> Connect</div>
        </div>
      </button>
    );
  }
  return (
    <button onClick={onToggle} title={acc.handle}
      style={{ border: active ? '2px solid var(--brand)' : '2px solid var(--line)', background: active ? 'var(--brand-soft)' : 'var(--surface)',
        borderRadius: 13, padding: '7px 11px 7px 7px', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
        transition: 'all .15s', position: 'relative' }}>
      <span style={{ opacity: active ? 1 : 0.55, transition: 'opacity .15s' }}><PlatformIcon platform={platform} size={28} /></span>
      <div style={{ textAlign: 'left' }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-1)', lineHeight: 1.1 }}>{PLATFORMS[platform].label}</div>
        <div style={{ fontSize: 10.5, color: 'var(--ink-3)' }}>{acc.handle}</div>
      </div>
      {active && <span style={{ position: 'absolute', top: -7, right: -7, width: 19, height: 19, borderRadius: '50%', background: 'var(--brand)', display: 'grid', placeItems: 'center', border: '2px solid var(--surface)' }}><Icon name="check" size={11} stroke={3} style={{ color: '#fff' }} /></span>}
    </button>
  );
}

function Composer({ client, layout = 'split', onOpenAI, onManage }) {
  const ordered = PLATFORM_ORDER.map(p => client.accounts.find(a => a.platform === p)).filter(Boolean);
  const connectedPlatforms = ordered.filter(a => a.connected).map(a => a.platform);
  const slug = client.name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const content = clientContent(client);
  const draft = content.composer;
  const bestTime = content.bestTimes[0];
  const [selected, setSelected] = React.useState(connectedPlatforms.slice(0, 3));
  const [text, setText] = React.useState(draft.text);
  const [img, setImg] = React.useState(draft.img);
  const [previewTab, setPreviewTab] = React.useState(connectedPlatforms[0] || 'instagram');
  const [date, setDate] = React.useState('2026-06-14');
  const [time, setTime] = React.useState('09:30');
  const [mode, setMode] = React.useState('schedule');
  const taRef = React.useRef(null);

  React.useEffect(() => { if (!selected.includes(previewTab) && selected.length) setPreviewTab(selected[0]); }, [selected]);

  const toggle = (p) => setSelected(s => s.includes(p) ? s.filter(x => x !== p) : [...s, p]);
  const connectedSet = new Set(connectedPlatforms);
  const insert = (str) => { setText(t => t + str); taRef.current && taRef.current.focus(); };

  const activePreview = previewTab && selected.includes(previewTab) ? previewTab : selected[0];
  const limit = CHAR_LIMITS[activePreview] || 2200;
  const over = text.length > limit;

  const editor = (
    <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="card-pad" style={{ paddingBottom: 14 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-2)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
          Publish to <span className="chip chip-pink">{selected.length} selected</span>
        </div>
        <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
          {ordered.map(a => <AccountToggle key={a.platform} acc={a} active={selected.includes(a.platform)} onToggle={() => toggle(a.platform)} onConnect={onManage} />)}
        </div>
      </div>
      <hr className="divider" />
      <div className="card-pad" style={{ flex: 1 }}>
        <textarea ref={taRef} value={text} onChange={e => setText(e.target.value)} placeholder="Write your post… ✍️"
          style={{ width: '100%', minHeight: 150, border: 'none', outline: 'none', resize: 'vertical', font: 'inherit',
            fontSize: 15.5, lineHeight: 1.55, color: 'var(--ink-1)', background: 'transparent' }} />
        {/* media strip */}
        <div style={{ display: 'flex', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
          {img && (
            <div style={{ position: 'relative' }}>
              <Swatch img={img} style={{ width: 88, height: 88, borderRadius: 12 }} />
              <button onClick={() => setImg(null)} style={{ position: 'absolute', top: -7, right: -7, width: 22, height: 22, borderRadius: '50%', background: 'var(--ink)', color: '#fff', border: '2px solid var(--surface)', cursor: 'pointer', display: 'grid', placeItems: 'center' }}><Icon name="plus" size={12} stroke={3} style={{ transform: 'rotate(45deg)' }} /></button>
            </div>
          )}
          <button onClick={() => setImg(Object.keys(IMG_SWATCHES)[Math.floor(Math.random()*6)])}
            style={{ width: 88, height: 88, borderRadius: 12, border: '2px dashed var(--line-2)', background: 'var(--surface-2)', cursor: 'pointer', display: 'grid', placeItems: 'center', color: 'var(--ink-3)' }}>
            <div style={{ textAlign: 'center' }}><Icon name="image" size={20} /><div style={{ fontSize: 10.5, marginTop: 2, fontWeight: 600 }}>Add media</div></div>
          </button>
        </div>
      </div>
      <hr className="divider" />
      {/* toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '11px 16px' }}>
        {[['smile',()=>insert(' \uD83D\uDE0A')],['hash',()=>insert(' #'+slug)],['image',()=>setImg(Object.keys(IMG_SWATCHES)[Math.floor(Math.random()*6)])],['link',()=>insert(' '+slug+'.com')]].map(([ic,fn]) => (
          <button key={ic} className="icon-btn" style={{ width: 36, height: 36, border: 'none', background: 'transparent' }} onClick={fn}><Icon name={ic} size={18} /></button>
        ))}
        <button className="btn btn-sm" style={{ background: 'var(--lime-soft)', color: '#5E7000', marginLeft: 4 }} onClick={() => { const caps = content.captions; setText(caps[Math.floor(Math.random()*caps.length)]); }}>
          <Icon name="sparkle" size={15} fill /> AI rewrite
        </button>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 12.5, fontWeight: 600, color: over ? 'var(--neg)' : 'var(--ink-3)' }}>
          {text.length} / {limit}
          <span style={{ fontWeight: 500, color: 'var(--ink-3)', marginLeft: 4 }}>· {PLATFORMS[activePreview]?.label}</span>
        </span>
      </div>
    </div>
  );

  const scheduleBar = (
    <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
      <div style={{ display: 'inline-flex', background: 'var(--surface-3)', borderRadius: 11, padding: 3 }}>
        {[['schedule','Schedule'],['now','Post now']].map(([v,l]) => (
          <button key={v} onClick={() => setMode(v)} style={{ border: 'none', cursor: 'pointer', font: 'inherit', fontWeight: 600, fontSize: 13, padding: '8px 15px', borderRadius: 9,
            background: mode===v ? 'var(--surface)' : 'transparent', color: mode===v ? 'var(--ink-1)' : 'var(--ink-3)', boxShadow: mode===v ? 'var(--shadow-sm)' : 'none' }}>{l}</button>
        ))}
      </div>
      {mode === 'schedule' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="field"><Icon name="calendar" size={16} style={{ color: 'var(--ink-3)' }} />
            <input type="date" value={date} onChange={e => setDate(e.target.value)} /></span>
          <span className="field"><Icon name="clock" size={16} style={{ color: 'var(--ink-3)' }} />
            <input type="time" value={time} onChange={e => setTime(e.target.value)} /></span>
          <button className="chip chip-lime" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setTime(to24(bestTime.time))}>
            <Icon name="sparkle" size={12} fill /> Best time {bestTime.time}</button>
        </div>
      )}
      <div style={{ flex: 1 }} />
      <button className="btn btn-ghost">Save draft</button>
      <button className="btn btn-primary btn-lg">
        <Icon name={mode==='now' ? 'send' : 'calendar'} size={16} />{mode === 'now' ? 'Publish now' : 'Schedule post'}
      </button>
    </div>
  );

  const previewPanel = (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--surface-2)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '13px 16px', borderBottom: '1px solid var(--line)', background: 'var(--surface)' }}>
        <Icon name="eye" size={16} style={{ color: 'var(--ink-2)' }} />
        <span style={{ fontWeight: 600, fontSize: 13.5 }}>Live preview</span>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', gap: 5 }}>
          {(selected.length ? selected : ['instagram']).map(p => (
            <button key={p} onClick={() => setPreviewTab(p)} title={PLATFORMS[p].label}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 2, borderRadius: '50%',
                outline: activePreview === p ? '2px solid var(--brand)' : '2px solid transparent', outlineOffset: 1,
                opacity: activePreview === p ? 1 : 0.5, transition: 'all .15s' }}>
              <PlatformIcon platform={p} size={30} />
            </button>
          ))}
        </div>
      </div>
      <div className="scroll-area" style={{ padding: '26px 20px', display: 'grid', placeItems: 'start center', flex: 1 }}>
        {selected.length ? <div className="fade-in" key={activePreview} style={{ width: '100%' }}><PlatformPreview platform={activePreview} text={text} img={img} client={client} /></div>
          : <div style={{ color: 'var(--ink-3)', textAlign: 'center', marginTop: 40 }}><Icon name="layers" size={32} /><div style={{ marginTop: 8, fontSize: 13 }}>Select a platform to preview</div></div>}
      </div>
    </div>
  );

  // ----- stacked layout: all selected previews in a row -----
  const stackedPreviews = (
    <div className="card card-pad" style={{ background: 'var(--surface-2)' }}>
      <div className="section-head"><h2>Preview on every platform</h2><div className="spacer" /><span style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 500 }}>{selected.length} platforms</span></div>
      <div style={{ display: 'flex', gap: 22, overflowX: 'auto', paddingBottom: 12 }} className="scroll-area">
        {(selected.length ? selected : ['instagram']).map(p => (
          <div key={p} style={{ flex: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 11, justifyContent: 'center' }}>
              <PlatformIcon platform={p} size={24} /><span style={{ fontWeight: 600, fontSize: 13 }}>{PLATFORMS[p].label}</span>
            </div>
            <div style={{ width: p==='tiktok' ? 252 : (p==='pinterest'?250:400) }}><PlatformPreview platform={p} text={text} img={img} client={client} /></div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="page stagger" style={{ maxWidth: layout === 'stacked' ? 1080 : 1320 }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20, gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: '-.5px' }}>Create a post</h2>
          <div style={{ fontSize: 13.5, color: 'var(--ink-2)', marginTop: 2 }}>Publishing as <b style={{ color: 'var(--ink-1)' }}>{client.name}</b> ✦</div>
        </div>
        <div style={{ flex: 1 }} />
        <button className="btn btn-soft" onClick={onOpenAI}><Icon name="sparkle" size={16} fill style={{ color: 'var(--brand)' }} /> Ask AI assistant</button>
      </div>

      {layout === 'split' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 0.82fr', gap: 16, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>{editor}{scheduleBar}</div>
          <div style={{ position: 'sticky', top: 0, height: 'calc(100vh - 168px)' }}>{previewPanel}</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {editor}
          {stackedPreviews}
          {scheduleBar}
        </div>
      )}
    </div>
  );
}

Object.assign(window, { Composer });

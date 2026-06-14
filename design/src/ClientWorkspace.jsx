/* ClientWorkspace.jsx — client switcher, Connections page, OAuth connect modal */
const { Icon, PlatformIcon, PLATFORMS, PLATFORM_ORDER, clientHandle, connectedCount } = window;

/* ---------------- Client switcher (sidebar) ---------------- */
function ClientAvatar({ client, size = 34 }) {
  return <span className="avatar" style={{ width: size, height: size, background: client.color, color: '#fff', fontSize: size * 0.42, fontWeight: 700 }}>{client.initials}</span>;
}

function ClientSwitcher({ clients, activeId, onSelect, onAdd }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  const active = clients.find(c => c.id === activeId);
  React.useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
  }, []);
  return (
    <div ref={ref} style={{ position: 'relative', padding: '0 4px 4px' }}>
      <button onClick={() => setOpen(o => !o)} className="client-trigger"
        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px', borderRadius: 13,
          border: '1px solid var(--side-line)', background: 'var(--surface-2)', cursor: 'pointer', textAlign: 'left' }}>
        <ClientAvatar client={active} size={34} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--side-ink)', lineHeight: 1.15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{active.name}</div>
          <div style={{ fontSize: 11, color: 'var(--side-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)' }} />{connectedCount(active)} connected
          </div>
        </div>
        <Icon name="chevD" size={16} style={{ color: 'var(--side-muted)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
      </button>

      {open && (
        <div className="client-menu" style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 4, right: 4, zIndex: 70,
          background: 'var(--surface)', border: '1px solid var(--line-2)', borderRadius: 16, boxShadow: 'var(--shadow-lg)', padding: 7, animation: 'riseIn .16s ease' }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--ink-3)', padding: '7px 9px 5px' }}>Your clients · {clients.length}</div>
          <div style={{ maxHeight: 320, overflowY: 'auto' }} className="scroll-area">
            {clients.map(c => (
              <button key={c.id} onClick={() => { onSelect(c.id); setOpen(false); }}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 9px', borderRadius: 11,
                  border: 'none', background: c.id === activeId ? 'var(--brand-soft)' : 'transparent', cursor: 'pointer', textAlign: 'left' }}
                onMouseEnter={e => { if (c.id !== activeId) e.currentTarget.style.background = 'var(--surface-2)'; }}
                onMouseLeave={e => { if (c.id !== activeId) e.currentTarget.style.background = 'transparent'; }}>
                <ClientAvatar client={c} size={32} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-1)', lineHeight: 1.2 }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>{c.type}</div>
                </div>
                <div style={{ display: 'flex', marginRight: 4 }}>
                  {c.accounts.filter(a => a.connected).slice(0, 4).map((a, i) => <span key={a.platform} style={{ marginLeft: i ? -7 : 0 }}><PlatformIcon platform={a.platform} size={18} ring /></span>)}
                </div>
                {c.id === activeId && <Icon name="check" size={15} stroke={3} style={{ color: 'var(--brand)' }} />}
              </button>
            ))}
          </div>
          <hr className="divider" style={{ margin: '6px 4px' }} />
          <button onClick={() => { onAdd(); setOpen(false); }}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '9px', borderRadius: 11, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--ink-1)', fontWeight: 600, fontSize: 13 }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <span style={{ width: 32, height: 32, borderRadius: 9, border: '1.5px dashed var(--line-2)', display: 'grid', placeItems: 'center', color: 'var(--ink-3)' }}><Icon name="plus" size={16} stroke={2.5} /></span>
            Add a client
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- OAuth-style connect modal ---------------- */
function ConnectModal({ client, platform, onClose, onConnect }) {
  const [step, setStep] = React.useState('auth'); // auth · loading · done
  const p = PLATFORMS[platform];
  const acct = client.accounts.find(a => a.platform === platform);
  const authorize = () => { setStep('loading'); setTimeout(() => setStep('done'), 1500); };
  const finish = () => { onConnect(client.id, platform); onClose(); };

  return (
    <div className="ai-scrim open" onClick={onClose} style={{ display: 'grid', placeItems: 'center' }}>
      <div onClick={e => e.stopPropagation()} className="card" style={{ width: 420, maxWidth: '92vw', overflow: 'hidden', animation: 'riseIn .2s ease' }}>
        {/* branded header */}
        <div style={{ background: p.grad, padding: '22px 22px 20px', display: 'flex', alignItems: 'center', gap: 13, position: 'relative' }}>
          <span style={{ width: 46, height: 46, borderRadius: 13, background: 'rgba(255,255,255,.16)', display: 'grid', placeItems: 'center' }}><PlatformIcon platform={platform} size={30} /></span>
          <div style={{ color: '#fff' }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>Connect {p.label}</div>
            <div style={{ fontSize: 12, opacity: .85 }}>for {client.name}</div>
          </div>
          <button onClick={onClose} style={{ position: 'absolute', top: 14, right: 14, width: 30, height: 30, borderRadius: 9, border: 'none', background: 'rgba(255,255,255,.18)', color: '#fff', cursor: 'pointer', display: 'grid', placeItems: 'center' }}><Icon name="plus" size={16} style={{ transform: 'rotate(45deg)' }} /></button>
        </div>

        {step === 'auth' && (
          <div style={{ padding: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 18 }}>
              <span className="brand-logo" style={{ width: 44, height: 44 }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#18141F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2 11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg></span>
              <Icon name="link" size={20} style={{ color: 'var(--ink-3)' }} />
              <PlatformIcon platform={platform} size={44} />
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--ink-2)', textAlign: 'center', margin: '0 0 16px' }}>
              <b style={{ color: 'var(--ink-1)' }}>CoreCast</b> is requesting permission to publish to <b style={{ color: 'var(--ink-1)' }}>{acct.handle}</b> on behalf of {client.name}.
            </p>
            <div style={{ background: 'var(--surface-2)', border: '1px solid var(--line)', borderRadius: 12, padding: 14, marginBottom: 18 }}>
              {[['edit','Create & publish posts'],['calendar','Schedule content'],['chart','Read insights & analytics']].map(([ic, t]) => (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '5px 0', fontSize: 13, color: 'var(--ink-1)' }}>
                  <Icon name="checkCircle" size={17} style={{ color: 'var(--green)' }} />{t}
                </div>
              ))}
            </div>
            <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={authorize}>
              <Icon name="check" size={17} stroke={2.5} /> Authorize &amp; connect
            </button>
            <div style={{ fontSize: 11, color: 'var(--ink-3)', textAlign: 'center', marginTop: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              <Icon name="link" size={12} /> Secure OAuth · we never see passwords
            </div>
          </div>
        )}

        {step === 'loading' && (
          <div style={{ padding: '46px 22px', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto 18px' }} />
            <div style={{ fontSize: 14.5, fontWeight: 600 }}>Connecting to {p.label}…</div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-3)', marginTop: 4 }}>Verifying permissions for {acct.handle}</div>
          </div>
        )}

        {step === 'done' && (
          <div style={{ padding: '38px 22px 26px', textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--pos-soft)', display: 'grid', placeItems: 'center', margin: '0 auto 16px', animation: 'pop .35s ease' }}>
              <Icon name="check" size={32} stroke={3} style={{ color: 'var(--green)' }} />
            </div>
            <div style={{ fontSize: 17, fontWeight: 700 }}>{p.label} connected!</div>
            <div style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 5, marginBottom: 20 }}>{acct.handle} is ready. Scheduled posts will now auto-publish to {p.label}.</div>
            <button className="btn btn-dark btn-lg" style={{ width: '100%' }} onClick={finish}>Done</button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- Connections page ---------------- */
function Connections({ client, onConnect, onDisconnect }) {
  const [modal, setModal] = React.useState(null); // platform
  const connected = client.accounts.filter(a => a.connected).length;
  const ordered = PLATFORM_ORDER.map(p => client.accounts.find(a => a.platform === p)).filter(Boolean);

  return (
    <div className="page stagger">
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 22, gap: 14, flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: '-.5px' }}>Connected accounts</h2>
            <span className="scribble" style={{ fontSize: 18, whiteSpace: 'nowrap' }}>{connected} live ✦</span>
          </div>
          <div style={{ fontSize: 13.5, color: 'var(--ink-2)', marginTop: 3 }}>{connected} of {client.accounts.length} platforms connected · publishing on behalf of {client.name}</div>
        </div>
        <div style={{ display: 'flex', gap: 9 }}>
          <button className="btn btn-ghost"><Icon name="refresh" size={15} /> Refresh tokens</button>
          <button className="btn btn-primary" onClick={() => { const next = ordered.find(a => !a.connected); if (next) setModal(next.platform); }}>
            <Icon name="plus" size={16} stroke={2.5} /> Connect account
          </button>
        </div>
      </div>

      {/* health banner */}
      <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16, background: 'linear-gradient(110deg,var(--brand-soft),var(--lime-soft))', border: 'none' }}>
        <span style={{ width: 46, height: 46, borderRadius: 13, background: 'var(--surface)', display: 'grid', placeItems: 'center', flex: 'none', boxShadow: 'var(--shadow-sm)' }}><Icon name="bolt" size={22} fill style={{ color: 'var(--brand)' }} /></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 14.5, color: '#18141F' }}>Auto-publishing is {connected >= 4 ? 'active' : 'partially set up'}</div>
          <div style={{ fontSize: 12.5, color: '#3a3540' }}>{connected} account{connected!==1?'s':''} will publish automatically. Connect the rest to reach this client&rsquo;s full audience.</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 'none' }}>
          <div style={{ width: 150, height: 8, borderRadius: 5, background: 'rgba(255,255,255,.6)', overflow: 'hidden' }}>
            <div style={{ width: `${(connected/client.accounts.length)*100}%`, height: '100%', background: 'var(--ink)', borderRadius: 5, transition: 'width .4s' }} />
          </div>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#18141F' }}>{Math.round((connected/client.accounts.length)*100)}%</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 14 }}>
        {ordered.map(a => (
          <div key={a.platform} className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 14,
            borderColor: a.connected ? 'var(--line)' : 'var(--line-2)' }}>
            <PlatformIcon platform={a.platform} size={48} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 15, fontWeight: 700 }}>{PLATFORMS[a.platform].label}</span>
                {a.connected
                  ? <span className="chip chip-green" style={{ fontSize: 10.5, padding: '2px 8px', whiteSpace: 'nowrap', flex: 'none' }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)' }} /> Connected</span>
                  : <span className="chip" style={{ fontSize: 10.5, padding: '2px 8px', whiteSpace: 'nowrap', flex: 'none' }}>Not connected</span>}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--ink-2)', marginTop: 2 }}>
                {a.connected ? <span>{a.handle} · <b style={{ color: 'var(--ink-1)' }}>{a.followers}</b> followers</span> : <span>Authorize to enable auto-posting</span>}
              </div>
            </div>
            {a.connected
              ? <button className="btn btn-soft btn-sm" onClick={() => onDisconnect(client.id, a.platform)}>Disconnect</button>
              : <button className="btn btn-primary btn-sm" onClick={() => setModal(a.platform)}><Icon name="link" size={14} /> Connect</button>}
          </div>
        ))}
      </div>

      {modal && <ConnectModal client={client} platform={modal} onClose={() => setModal(null)} onConnect={onConnect} />}
    </div>
  );
}

Object.assign(window, { ClientSwitcher, Connections, ConnectModal, ClientAvatar });

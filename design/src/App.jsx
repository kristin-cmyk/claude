/* App.jsx — shell: sidebar, topbar, routing, tweaks, multi-client */
const { Icon, PlatformIcon, PLATFORM_ORDER, POSTS, clientPosts,
        Dashboard, Composer, Schedule, AIAssistant,
        CLIENTS, ClientSwitcher, Connections, connectedCount,
        useTweaks, TweaksPanel, TweakSection, TweakRadio, TweakColor, TweakToggle } = window;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "visualStyle": "soft",
  "accent": "#FF74EC",
  "composerLayout": "split",
  "scheduleView": "calendar",
  "handwriting": true,
  "density": "regular"
}/*EDITMODE-END*/;

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'create',    label: 'Create post', icon: 'edit' },
  { id: 'calendar',  label: 'Calendar', icon: 'calendar' },
  { id: 'queue',     label: 'Queue', icon: 'layers' },
];
const NAV2 = [
  { id: 'connections', label: 'Connections', icon: 'link' },
  { id: 'analytics',   label: 'Analytics', icon: 'chart' },
  { id: 'inbox',       label: 'Inbox', icon: 'inbox' },
];

const TITLES = {
  dashboard:   ['Dashboard', 'Your cross-platform command center'],
  create:      ['Create post', 'Compose once, publish everywhere'],
  calendar:    ['Calendar', 'See everything that\u2019s scheduled'],
  queue:       ['Queue', 'Your upcoming posts in order'],
  connections: ['Connections', 'Link this client\u2019s social accounts'],
  analytics:   ['Analytics', 'Performance across every channel'],
  inbox:       ['Inbox', 'Comments & messages in one place'],
};

function Sidebar({ route, setRoute, onOpenAI, handwriting, clients, activeId, onSelectClient, onAddClient, badges = {} }) {
  const NavBtn = (n) => {
    const badge = n.badge != null ? n.badge : badges[n.id];
    return (
    <button key={n.id} className={'nav-item' + (route === n.id ? ' active' : '')} onClick={() => setRoute(n.id)}>
      <span className="nav-ic"><Icon name={n.icon} size={19} /></span>{n.label}
      {badge ? <span className="nav-count">{badge}</span> : null}
    </button>
  ); };
  return (
    <aside className="sidebar">
      <div className="brand-mark" style={{ paddingBottom: 14 }}>
        <span className="brand-logo"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#18141F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2 11 13" /><path d="M22 2l-7 20-4-9-9-4z" /></svg></span>
        <div>
          <div className="brand-word">core<b>cast</b></div>
          {handwriting && <div className="brand-sub">core brand marketing ✦</div>}
        </div>
      </div>

      <div className="nav-label" style={{ paddingTop: 0, paddingBottom: 6 }}>Client</div>
      <ClientSwitcher clients={clients} activeId={activeId} onSelect={onSelectClient} onAdd={onAddClient} />

      <button className="btn btn-primary" style={{ margin: '8px 4px 6px', justifyContent: 'flex-start', padding: '11px 14px' }} onClick={() => setRoute('create')}>
        <Icon name="plus" size={17} stroke={2.6} /> New post
      </button>

      <div className="nav-label">Workspace</div>
      {NAV.map(NavBtn)}
      <div className="nav-label">Manage</div>
      {NAV2.map(NavBtn)}

      <div className="side-foot">
        <button className="side-card" style={{ border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left' }} onClick={onOpenAI}>
          <h5 style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="sparkle" size={14} fill /> AI Copilot</h5>
          <p>Generate captions & find your best times to post.</p>
          <span style={{ fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>Open assistant <Icon name="chevR" size={13} stroke={2.5} /></span>
        </button>
        <div className="side-user">
          <span className="avatar" style={{ width: 34, height: 34, background: 'linear-gradient(135deg,#FF74EC,#A974FF)', color: '#fff', fontSize: 14 }}>K</span>
          <div style={{ flex: 1 }}><div className="nm">Kristin</div><div className="pl">CORE Brand Marketing · Admin</div></div>
          <Icon name="settings" size={17} style={{ color: 'var(--side-muted)' }} />
        </div>
      </div>
    </aside>
  );
}

function ConnectedRow({ client, onManage }) {
  const connected = client.accounts.filter(a => a.connected);
  return (
    <button onClick={onManage} title="Manage connections" style={{ display: 'flex', alignItems: 'center', gap: 7, border: 'none', background: 'transparent', cursor: 'pointer', padding: '4px 6px', borderRadius: 10 }}>
      {connected.slice(0, 7).map((a, i) => (
        <span key={a.platform} style={{ marginLeft: i ? -8 : 0, zIndex: 7 - i }} title={a.handle}><PlatformIcon platform={a.platform} size={28} ring /></span>
      ))}
      <span style={{ fontSize: 12.5, color: 'var(--ink-2)', fontWeight: 600, marginLeft: 6 }}>{connected.length} connected</span>
    </button>
  );
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [route, setRoute] = React.useState('dashboard');
  const [aiOpen, setAiOpen] = React.useState(false);
  const [clients, setClients] = React.useState(CLIENTS);
  const [activeId, setActiveId] = React.useState(CLIENTS[0].id);
  const [addCount, setAddCount] = React.useState(0);

  const activeClient = clients.find(c => c.id === activeId) || clients[0];
  const [title, sub] = TITLES[route] || TITLES.dashboard;
  const dens = t.density === 'compact' ? 0.92 : t.density === 'comfy' ? 1.06 : 1;
  const scheduledCount = clientPosts(activeClient).filter(p => p.status === 'scheduled').length;

  const setConn = (clientId, platform, on) => setClients(cs => cs.map(c => c.id !== clientId ? c : {
    ...c, accounts: c.accounts.map(a => a.platform !== platform ? a : { ...a, connected: on, followers: on && a.followers === '\u2014' ? '0' : a.followers })
  }));
  const connect = (cid, p) => setConn(cid, p, true);
  const disconnect = (cid, p) => setConn(cid, p, false);

  const addClient = () => {
    const n = addCount + 1; setAddCount(n);
    const id = 'client-' + n;
    const nc = { id, name: 'New Client ' + n, initials: 'N' + n, type: 'Set up this client', plan: 'Trial',
      color: 'linear-gradient(135deg,#908B9C,#5B5666)',
      accounts: PLATFORM_ORDER.map(p => ({ platform: p, handle: '@new-client', followers: '\u2014', connected: false })) };
    setClients(cs => [...cs, nc]); setActiveId(id); setRoute('connections');
  };

  const selectClient = (id) => { setActiveId(id); };

  return (
    <div className="app-root" data-theme={t.visualStyle} data-hw={String(!!t.handwriting)} style={{ '--brand': t.accent, fontSize: `${15*dens}px` }}>
      <Sidebar route={route} setRoute={setRoute} onOpenAI={() => setAiOpen(true)} handwriting={t.handwriting}
        clients={clients} activeId={activeId} onSelectClient={selectClient} onAddClient={addClient} badges={{ calendar: scheduledCount }} />

      <div className="main-col">
        <header className="topbar">
          <div>
            <h1>{title}</h1>
            <div className="sub">{sub} · <b style={{ color: 'var(--ink-1)' }}>{activeClient.name}</b></div>
          </div>
          <div className="topbar-spacer" />
          <ConnectedRow client={activeClient} onManage={() => setRoute('connections')} />
          <div className="searchbox"><Icon name="search" size={16} /><input placeholder="Search posts, drafts…" /></div>
          <button className="icon-btn"><Icon name="bell" size={18} /><span className="dot" /></button>
          <button className="btn btn-dark" onClick={() => setRoute('create')}><Icon name="plus" size={16} stroke={2.5} /> Create</button>
        </header>

        <div className="scroll-area" key={route + ':' + activeId}>
          {route === 'dashboard' && <Dashboard client={activeClient} />}
          {route === 'analytics' && <Dashboard client={activeClient} />}
          {route === 'create' && <Composer key={activeId} client={activeClient} layout={t.composerLayout} onOpenAI={() => setAiOpen(true)} onManage={() => setRoute('connections')} />}
          {route === 'calendar' && <Schedule key={activeId} client={activeClient} defaultView={t.scheduleView} />}
          {route === 'queue' && <Schedule key={activeId+':q'} client={activeClient} defaultView="queue" />}
          {route === 'connections' && <Connections client={activeClient} onConnect={connect} onDisconnect={disconnect} />}
          {route === 'inbox' && <Dashboard client={activeClient} />}
        </div>
      </div>

      {!aiOpen && <button className="float-ai" onClick={() => setAiOpen(true)} title="Open AI Copilot"><Icon name="sparkle" size={24} fill /></button>}
      <AIAssistant open={aiOpen} onClose={() => setAiOpen(false)} client={activeClient} />

      <TweaksPanel>
        <TweakSection label="Visual style" />
        <TweakRadio label="Theme" value={t.visualStyle} options={[{value:'soft',label:'Soft'},{value:'vibrant',label:'Vibrant'},{value:'dark',label:'Dark'}]}
          onChange={v => setTweak('visualStyle', v)} />
        <TweakColor label="Accent" value={t.accent} options={['#FF74EC','#A974FF','#24AF60','#FF7A9D','#3B7BF6']}
          onChange={v => setTweak('accent', v)} />
        <TweakToggle label="Handwriting accents" value={t.handwriting} onChange={v => setTweak('handwriting', v)} />
        <TweakRadio label="Density" value={t.density} options={['compact','regular','comfy']} onChange={v => setTweak('density', v)} />

        <TweakSection label="Composer" />
        <TweakRadio label="Layout" value={t.composerLayout} options={[{value:'split',label:'Split'},{value:'stacked',label:'Stacked'}]}
          onChange={v => { setTweak('composerLayout', v); setRoute('create'); }} />

        <TweakSection label="Schedule" />
        <TweakRadio label="Default view" value={t.scheduleView} options={[{value:'calendar',label:'Calendar'},{value:'queue',label:'Queue'}]}
          onChange={v => { setTweak('scheduleView', v); setRoute('calendar'); }} />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);

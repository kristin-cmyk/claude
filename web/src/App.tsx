// App shell — sidebar, client switcher, topbar, routing. Server-backed (handoff
// §7): the client list and connection status come from the API, not mock arrays.
import { useEffect, useRef, useState } from 'react';
import { Icon, PlatformIcon } from './components/Icon';
import { useClients } from './api/hooks';
import type { ClientWithAccounts } from './api/client';
import { Composer } from './screens/Composer';
import { Connections } from './screens/Connections';
import { Schedule } from './screens/Schedule';

type Route = 'create' | 'calendar' | 'queue' | 'connections';

const NAV: { id: Route; label: string; icon: string }[] = [
  { id: 'create', label: 'Create post', icon: 'edit' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar' },
  { id: 'queue', label: 'Queue', icon: 'layers' },
];
const MANAGE: { id: Route; label: string; icon: string }[] = [{ id: 'connections', label: 'Connections', icon: 'link' }];

const TITLES: Record<Route, [string, string]> = {
  create: ['Create post', 'Compose once, publish everywhere'],
  calendar: ['Calendar', 'See everything that’s scheduled'],
  queue: ['Queue', 'Your upcoming posts in order'],
  connections: ['Connections', 'Link this client’s social accounts'],
};

export default function App() {
  const { data: clients, isLoading, isError, error } = useClients();
  const [activeId, setActiveId] = useState<string | null>(() => localStorage.getItem('corecast.activeClient'));
  const [route, setRoute] = useState<Route>('create');
  const [flash, setFlash] = useState<string | null>(null);

  // Handle the OAuth return: /connections?connected=<platform>
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connected = params.get('connected');
    if (connected) {
      setRoute('connections');
      setFlash(connected);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (activeId) localStorage.setItem('corecast.activeClient', activeId);
  }, [activeId]);

  if (isLoading) return <Splash text="Loading workspace…" />;
  if (isError) return <Splash text={`Can’t reach the API. Is the server running? (${String(error)})`} error />;
  if (!clients || clients.length === 0) return <Splash text="No clients yet. Run `npm run seed` in server/." error />;

  const activeClient = clients.find((c) => c.id === activeId) ?? clients[0]!;
  const [title, sub] = TITLES[route];
  const scheduledBadge = undefined; // (could surface a count once cached)

  return (
    <div className="app-root" data-theme="soft" data-hw="true" style={{ fontSize: '15px' }}>
      <aside className="sidebar">
        <div className="brand-mark" style={{ paddingBottom: 14 }}>
          <span className="brand-logo">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#18141F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 2 11 13" />
              <path d="M22 2l-7 20-4-9-9-4z" />
            </svg>
          </span>
          <div>
            <div className="brand-word">core<b>cast</b></div>
            <div className="brand-sub">core brand marketing ✦</div>
          </div>
        </div>

        <div className="nav-label" style={{ paddingTop: 0, paddingBottom: 6 }}>Client</div>
        <ClientSwitcher clients={clients} activeId={activeClient.id} onSelect={setActiveId} />

        <button className="btn btn-primary" style={{ margin: '8px 4px 6px', justifyContent: 'flex-start', padding: '11px 14px' }} onClick={() => setRoute('create')}>
          <Icon name="plus" size={17} stroke={2.6} /> New post
        </button>

        <div className="nav-label">Workspace</div>
        {NAV.map((n) => (
          <NavBtn key={n.id} n={n} active={route === n.id} badge={scheduledBadge} onClick={() => setRoute(n.id)} />
        ))}
        <div className="nav-label">Manage</div>
        {MANAGE.map((n) => (
          <NavBtn key={n.id} n={n} active={route === n.id} onClick={() => setRoute(n.id)} />
        ))}

        <div className="side-foot">
          <div className="side-user">
            <span className="avatar" style={{ width: 34, height: 34, background: 'linear-gradient(135deg,#FF74EC,#A974FF)', color: '#fff', fontSize: 14 }}>K</span>
            <div style={{ flex: 1 }}>
              <div className="nm">Kristin</div>
              <div className="pl">CORE Brand Marketing · Admin</div>
            </div>
            <Icon name="settings" size={17} style={{ color: 'var(--side-muted)' }} />
          </div>
        </div>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <div>
            <h1>{title}</h1>
            <div className="sub">
              {sub} · <b style={{ color: 'var(--ink-1)' }}>{activeClient.name}</b>
            </div>
          </div>
          <div className="topbar-spacer" />
          <button className="btn btn-dark" onClick={() => setRoute('create')}>
            <Icon name="plus" size={16} stroke={2.5} /> Create
          </button>
        </header>

        <div className="scroll-area" key={route + ':' + activeClient.id}>
          {route === 'create' && <Composer client={activeClient} onManage={() => setRoute('connections')} />}
          {route === 'calendar' && <Schedule clientId={activeClient.id} defaultView="calendar" />}
          {route === 'queue' && <Schedule clientId={activeClient.id} defaultView="queue" />}
          {route === 'connections' && <Connections client={activeClient} connectedFlash={flash} />}
        </div>
      </div>
    </div>
  );
}

function NavBtn({ n, active, badge, onClick }: { n: { id: Route; label: string; icon: string }; active: boolean; badge?: number; onClick: () => void }) {
  return (
    <button className={'nav-item' + (active ? ' active' : '')} onClick={onClick}>
      <span className="nav-ic"><Icon name={n.icon} size={19} /></span>
      {n.label}
      {badge ? <span className="nav-count">{badge}</span> : null}
    </button>
  );
}

function ClientSwitcher({ clients, activeId, onSelect }: { clients: ClientWithAccounts[]; activeId: string; onSelect: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = clients.find((c) => c.id === activeId)!;

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const connectedCount = (c: ClientWithAccounts) => c.accounts.filter((a) => a.connected).length;

  return (
    <div ref={ref} style={{ position: 'relative', padding: '0 4px 4px' }}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="client-trigger"
        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px', borderRadius: 13, border: '1px solid var(--side-line)', background: 'var(--surface-2)', cursor: 'pointer', textAlign: 'left' }}
      >
        <ClientAvatar client={active} size={34} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--side-ink)', lineHeight: 1.15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{active.name}</div>
          <div style={{ fontSize: 11, color: 'var(--side-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)' }} />
            {connectedCount(active)} connected
          </div>
        </div>
        <Icon name="chevD" size={16} style={{ color: 'var(--side-muted)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
      </button>

      {open && (
        <div style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 4, right: 4, zIndex: 70, background: 'var(--surface)', border: '1px solid var(--line-2)', borderRadius: 16, boxShadow: 'var(--shadow-lg)', padding: 7 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--ink-3)', padding: '7px 9px 5px' }}>Your clients · {clients.length}</div>
          <div style={{ maxHeight: 320, overflowY: 'auto' }} className="scroll-area">
            {clients.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  onSelect(c.id);
                  setOpen(false);
                }}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 9px', borderRadius: 11, border: 'none', background: c.id === activeId ? 'var(--brand-soft)' : 'transparent', cursor: 'pointer', textAlign: 'left' }}
              >
                <ClientAvatar client={c} size={32} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-1)', lineHeight: 1.2 }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>{c.type}</div>
                </div>
                <div style={{ display: 'flex', marginRight: 4 }}>
                  {c.accounts.filter((a) => a.connected).slice(0, 4).map((a, i) => (
                    <span key={a.platform} style={{ marginLeft: i ? -7 : 0 }}>
                      <PlatformIcon platform={a.platform} size={18} ring />
                    </span>
                  ))}
                </div>
                {c.id === activeId && <Icon name="check" size={15} stroke={3} style={{ color: 'var(--brand)' }} />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ClientAvatar({ client, size = 34 }: { client: ClientWithAccounts; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size, background: client.color, color: '#fff', fontSize: size * 0.42, fontWeight: 700 }}>
      {client.initials}
    </span>
  );
}

function Splash({ text, error = false }: { text: string; error?: boolean }) {
  return (
    <div style={{ display: 'grid', placeItems: 'center', height: '100vh', fontFamily: 'Poppins, sans-serif', padding: 24, textAlign: 'center' }}>
      <div style={{ maxWidth: 420, color: error ? '#F0476A' : '#5B5666', fontSize: 14, fontWeight: 500 }}>{text}</div>
    </div>
  );
}

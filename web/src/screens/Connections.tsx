// Connections page — the real OAuth flow (handoff §4.1) replacing the
// prototype's fake ConnectModal. "Connect" starts the authorization-code flow;
// "Disconnect" revokes + deletes the token; "Refresh tokens" re-runs the grant.
import { Icon, PlatformIcon } from '../components/Icon';
import { PLATFORM_META, PLATFORM_ORDER } from '../lib/platforms';
import type { ClientWithAccounts } from '../api/client';
import { useConnect, useDisconnect, useRefreshTokens } from '../api/hooks';

export function Connections({ client, connectedFlash }: { client: ClientWithAccounts; connectedFlash?: string | null }) {
  const connect = useConnect(client.id);
  const disconnect = useDisconnect(client.id);
  const refresh = useRefreshTokens(client.id);

  const ordered = PLATFORM_ORDER.map((p) => client.accounts.find((a) => a.platform === p)).filter(
    (a): a is NonNullable<typeof a> => Boolean(a),
  );
  const connected = client.accounts.filter((a) => a.connected).length;
  const total = client.accounts.length;
  const pct = total ? Math.round((connected / total) * 100) : 0;

  return (
    <div className="page stagger">
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 22, gap: 14, flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: '-.5px' }}>Connected accounts</h2>
            <span className="scribble" style={{ fontSize: 18, whiteSpace: 'nowrap' }}>{connected} live ✦</span>
          </div>
          <div style={{ fontSize: 13.5, color: 'var(--ink-2)', marginTop: 3 }}>
            {connected} of {total} platforms connected · publishing on behalf of {client.name}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 9 }}>
          <button className="btn btn-ghost" onClick={() => refresh.mutate()} disabled={refresh.isPending}>
            <Icon name="refresh" size={15} /> {refresh.isPending ? 'Refreshing…' : 'Refresh tokens'}
          </button>
          <button
            className="btn btn-primary"
            onClick={() => {
              const next = ordered.find((a) => !a.connected);
              if (next) connect.mutate(next.platform);
            }}
          >
            <Icon name="plus" size={16} stroke={2.5} /> Connect account
          </button>
        </div>
      </div>

      {connectedFlash && (
        <div className="card card-pad" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10, background: 'var(--pos-soft)', border: 'none' }}>
          <Icon name="checkCircle" size={20} style={{ color: 'var(--pos)' }} />
          <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink-1)' }}>
            {PLATFORM_META[connectedFlash as keyof typeof PLATFORM_META]?.label ?? connectedFlash} connected — auto-publishing is live.
          </span>
        </div>
      )}

      {/* health banner */}
      <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16, background: 'linear-gradient(110deg,var(--brand-soft),var(--lime-soft))', border: 'none' }}>
        <span style={{ width: 46, height: 46, borderRadius: 13, background: 'var(--surface)', display: 'grid', placeItems: 'center', flex: 'none', boxShadow: 'var(--shadow-sm)' }}>
          <Icon name="bolt" size={22} fill style={{ color: 'var(--brand)' }} />
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 14.5, color: '#18141F' }}>Auto-publishing is {connected >= 4 ? 'active' : 'partially set up'}</div>
          <div style={{ fontSize: 12.5, color: '#3a3540' }}>
            {connected} account{connected !== 1 ? 's' : ''} will publish automatically. Connect the rest to reach this client’s full audience.
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 'none' }}>
          <div style={{ width: 150, height: 8, borderRadius: 5, background: 'rgba(255,255,255,.6)', overflow: 'hidden' }}>
            <div style={{ width: `${pct}%`, height: '100%', background: 'var(--ink)', borderRadius: 5, transition: 'width .4s' }} />
          </div>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#18141F' }}>{pct}%</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 14 }}>
        {ordered.map((a) => (
          <div key={a.platform} className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 14, borderColor: a.connected ? 'var(--line)' : 'var(--line-2)' }}>
            <PlatformIcon platform={a.platform} size={48} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 15, fontWeight: 700 }}>{PLATFORM_META[a.platform].label}</span>
                {a.connected ? (
                  <span className="chip chip-green" style={{ fontSize: 10.5, padding: '2px 8px', whiteSpace: 'nowrap', flex: 'none' }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)' }} /> Connected
                  </span>
                ) : (
                  <span className="chip" style={{ fontSize: 10.5, padding: '2px 8px', whiteSpace: 'nowrap', flex: 'none' }}>
                    {a.status === 'expired' ? 'Token expired' : 'Not connected'}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--ink-2)', marginTop: 2 }}>
                {a.connected ? (
                  <span>
                    {a.handle}
                    {a.followerCount != null && (
                      <>
                        {' · '}
                        <b style={{ color: 'var(--ink-1)' }}>{a.followerCount.toLocaleString()}</b> followers
                      </>
                    )}
                  </span>
                ) : (
                  <span>Authorize to enable auto-posting</span>
                )}
              </div>
            </div>
            {a.connected ? (
              <button className="btn btn-soft btn-sm" onClick={() => disconnect.mutate(a.platform)} disabled={disconnect.isPending}>
                Disconnect
              </button>
            ) : (
              <button className="btn btn-primary btn-sm" onClick={() => connect.mutate(a.platform)}>
                <Icon name="link" size={14} /> Connect
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

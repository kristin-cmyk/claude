// Per-platform post preview cards, ported from the prototype's Previews.jsx and
// adapted to real media URLs + the API's AccountView shape.
import type { ReactNode } from 'react';
import { Icon } from '../components/Icon';
import type { AccountView } from '../api/client';
import type { Platform } from '../lib/platforms';

export interface PreviewClient {
  name: string;
  initials: string;
  color: string;
  accounts: AccountView[];
}

interface PreviewProps {
  text: string;
  img: string | null;
  client: PreviewClient;
}

const FALLBACK_GRAD = 'linear-gradient(135deg,#FF74EC,#A974FF)';

function ident(client: PreviewClient) {
  const ig = client.accounts.find((a) => a.platform === 'instagram');
  const at = client.accounts.find((a) => a.platform === 'x') || client.accounts.find((a) => a.platform === 'tiktok');
  const li = client.accounts.find((a) => a.platform === 'linkedin');
  return {
    name: client.name,
    initials: client.initials,
    color: client.color,
    igHandle: ig ? ig.handle.replace(/^@/, '') : 'yourbrand',
    atHandle: at ? (at.handle.startsWith('@') ? at.handle : '@' + at.handle) : '@yourbrand',
    shortName: client.name.split(' ')[0],
    followers: li && li.followerCount ? formatCount(li.followerCount) : '12.9K',
  };
}

function formatCount(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
}

function Av({ client, size = 38 }: { client: PreviewClient; size?: number }) {
  const id = ident(client);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: id.color,
        display: 'grid',
        placeItems: 'center',
        color: '#fff',
        fontWeight: 700,
        fontSize: size * 0.42,
        flex: 'none',
      }}
    >
      {id.initials}
    </div>
  );
}

function Media({ img, h = 300, radius = 0 }: { img: string | null; h?: number; radius?: number }) {
  if (!img) return null;
  return (
    <div
      style={{ width: '100%', height: h, borderRadius: radius, background: `#000 center/cover no-repeat url("${img}")` }}
    />
  );
}

function fmtText(text: string, placeholder: string): ReactNode {
  if (!text) return <span style={{ color: 'var(--ink-3)' }}>{placeholder}</span>;
  return text.split(/(\s+)/).map((w, i) =>
    /^[#@]\w+/.test(w) ? (
      <span key={i} style={{ color: '#3B7BF6' }}>
        {w}
      </span>
    ) : (
      <span key={i}>{w}</span>
    ),
  );
}

function IGPreview({ text, img, client }: PreviewProps) {
  const id = ident(client);
  return (
    <div style={{ background: '#fff', color: '#18141F', borderRadius: 14, overflow: 'hidden', border: '1px solid #ECEAF0', maxWidth: 380, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 13px' }}>
        <Av client={client} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{id.igHandle}</div>
          <div style={{ fontSize: 11, color: '#8E8E8E' }}>Original audio</div>
        </div>
        <Icon name="more" size={18} style={{ color: '#18141F' }} />
      </div>
      {img ? (
        <Media img={img} h={380} />
      ) : (
        <div style={{ height: 380, background: 'linear-gradient(135deg,#FF74EC22,#A974FF22)', display: 'grid', placeItems: 'center', color: '#B7B2C0' }}>
          <Icon name="image" size={40} />
        </div>
      )}
      <div style={{ display: 'flex', gap: 16, padding: '11px 13px 6px' }}>
        <Icon name="heart" size={23} />
        <Icon name="comment" size={23} />
        <Icon name="send" size={23} />
        <Icon name="pin" size={23} style={{ marginLeft: 'auto' }} />
      </div>
      <div style={{ padding: '0 13px 14px', fontSize: 13.5, lineHeight: 1.45 }}>
        <div style={{ fontWeight: 600, marginBottom: 2 }}>12,408 likes</div>
        <span style={{ fontWeight: 600, marginRight: 6 }}>{id.igHandle}</span>
        {fmtText(text, 'Your caption will appear here…')}
      </div>
    </div>
  );
}

function XPreview({ text, img, client }: PreviewProps) {
  const id = ident(client);
  return (
    <div style={{ background: '#fff', color: '#0F1419', borderRadius: 14, border: '1px solid #ECEAF0', padding: 15, maxWidth: 420, margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 11 }}>
        <Av client={client} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 14 }}>
            <span style={{ fontWeight: 700 }}>{id.name}</span>
            <span style={{ color: '#536471', fontSize: 13.5 }}>{id.atHandle} · 1m</span>
            <Icon name="more" size={16} style={{ color: '#536471', marginLeft: 'auto' }} />
          </div>
          <div style={{ fontSize: 14.5, lineHeight: 1.45, margin: '3px 0 10px', whiteSpace: 'pre-wrap' }}>{fmtText(text, "What's happening?")}</div>
          {img && <Media img={img} h={210} radius={14} />}
          <div style={{ display: 'flex', justifyContent: 'space-between', maxWidth: 300, marginTop: 11, color: '#536471' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5 }}><Icon name="comment" size={16} />42</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5 }}><Icon name="repeat" size={16} />128</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5 }}><Icon name="heart" size={16} />1.2K</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5 }}><Icon name="eye" size={16} />48K</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function LIPreview({ text, img, client }: PreviewProps) {
  const id = ident(client);
  return (
    <div style={{ background: '#fff', color: '#000', borderRadius: 14, border: '1px solid #ECEAF0', overflow: 'hidden', maxWidth: 420, margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 10, padding: '13px 15px 8px' }}>
        <Av client={client} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{id.name}</div>
          <div style={{ fontSize: 11.5, color: '#666' }}>{id.followers} followers</div>
          <div style={{ fontSize: 11.5, color: '#666', display: 'flex', alignItems: 'center', gap: 4 }}>
            Promoted · <Icon name="globe" size={12} />
          </div>
        </div>
        <span style={{ color: '#0A66C2', fontWeight: 600, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 4 }}>
          <Icon name="plus" size={15} />Follow
        </span>
      </div>
      <div style={{ padding: '0 15px 11px', fontSize: 13.5, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{fmtText(text, 'Share an insight with your network…')}</div>
      {img && <Media img={img} h={230} />}
      <div style={{ display: 'flex', justifyContent: 'space-around', padding: '6px 8px', borderTop: '1px solid #ECEAF0', color: '#666' }}>
        {([['heart', 'Like'], ['comment', 'Comment'], ['repeat', 'Repost'], ['send', 'Send']] as const).map(([ic, l]) => (
          <span key={ic} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600, padding: '7px 10px' }}>
            <Icon name={ic} size={17} />
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

function FBPreview({ text, img, client }: PreviewProps) {
  const id = ident(client);
  return (
    <div style={{ background: '#fff', color: '#050505', borderRadius: 14, border: '1px solid #ECEAF0', overflow: 'hidden', maxWidth: 420, margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 10, padding: '13px 15px 8px', alignItems: 'center' }}>
        <Av client={client} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{id.name}</div>
          <div style={{ fontSize: 11.5, color: '#65676B', display: 'flex', alignItems: 'center', gap: 4 }}>
            2h · <Icon name="globe" size={12} />
          </div>
        </div>
        <Icon name="more" size={18} style={{ color: '#65676B' }} />
      </div>
      <div style={{ padding: '0 15px 11px', fontSize: 14, lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>{fmtText(text, 'What’s on your mind?')}</div>
      {img && <Media img={img} h={230} />}
      <div style={{ display: 'flex', justifyContent: 'space-around', padding: '4px 8px', borderTop: '1px solid #ECEAF0', color: '#65676B' }}>
        {([['heart', 'Like'], ['comment', 'Comment'], ['send', 'Share']] as const).map(([ic, l]) => (
          <span key={ic} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, padding: '8px 10px' }}>
            <Icon name={ic} size={18} />
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

function TTPreview({ text, img, client }: PreviewProps) {
  const id = ident(client);
  return (
    <div
      style={{
        width: 252,
        height: 448,
        borderRadius: 22,
        overflow: 'hidden',
        position: 'relative',
        margin: '0 auto',
        background: img ? `#000 center/cover no-repeat url("${img}")` : 'linear-gradient(160deg,#2b2b3a,#18141F)',
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      {!img && (
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.5)' }}>
          <Icon name="play" size={44} fill />
        </div>
      )}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(0,0,0,.6),transparent 45%)' }} />
      <div style={{ position: 'absolute', right: 10, bottom: 78, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', color: '#fff' }}>
        {([['heart', '328K'], ['comment', '2.4K'], ['pin', 'Save'], ['send', 'Share']] as const).map(([ic, n]) => (
          <div key={ic} style={{ textAlign: 'center' }}>
            <Icon name={ic} size={26} fill={ic === 'heart'} />
            <div style={{ fontSize: 10.5, fontWeight: 600, marginTop: 2 }}>{n}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 13, right: 60, bottom: 16, color: '#fff' }}>
        <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 4 }}>{id.atHandle}</div>
        <div style={{ fontSize: 12.5, lineHeight: 1.4 }}>{text || <span style={{ opacity: 0.7 }}>Add a hook for your video…</span>}</div>
      </div>
    </div>
  );
}

function YTPreview({ text, img, client }: PreviewProps) {
  const id = ident(client);
  return (
    <div style={{ background: '#fff', color: '#0F0F0F', borderRadius: 14, border: '1px solid #ECEAF0', overflow: 'hidden', maxWidth: 380, margin: '0 auto' }}>
      <div style={{ position: 'relative' }}>
        <div
          style={{
            width: '100%',
            height: 214,
            display: 'grid',
            placeItems: 'center',
            background: img ? `#000 center/cover no-repeat url("${img}")` : FALLBACK_GRAD,
          }}
        >
          <span style={{ width: 54, height: 38, borderRadius: 10, background: 'rgba(0,0,0,.6)', display: 'grid', placeItems: 'center' }}>
            <Icon name="play" size={20} fill style={{ color: '#fff' }} />
          </span>
        </div>
        <span style={{ position: 'absolute', bottom: 8, right: 8, background: 'rgba(0,0,0,.8)', color: '#fff', fontSize: 11, fontWeight: 600, padding: '1px 5px', borderRadius: 4 }}>4:12</span>
      </div>
      <div style={{ display: 'flex', gap: 11, padding: 13 }}>
        <Av client={client} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {text || 'Your video title goes here'}
          </div>
          <div style={{ fontSize: 12.5, color: '#606060', marginTop: 4 }}>{id.shortName} · 24K views · 1h ago</div>
        </div>
      </div>
    </div>
  );
}

function PINPreview({ text, img, client }: PreviewProps) {
  const id = ident(client);
  return (
    <div style={{ maxWidth: 250, margin: '0 auto' }}>
      <div style={{ position: 'relative', borderRadius: 18, overflow: 'hidden' }}>
        <div style={{ width: '100%', height: 330, background: img ? `#000 center/cover no-repeat url("${img}")` : 'linear-gradient(135deg,#ECFF74,#74FFC0)' }} />
        <button
          style={{ position: 'absolute', top: 10, right: 10, background: '#E60023', color: '#fff', border: 'none', fontWeight: 700, fontSize: 13, padding: '8px 14px', borderRadius: 20, cursor: 'pointer' }}
        >
          Save
        </button>
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, marginTop: 9, lineHeight: 1.35, color: 'var(--ink-1)' }}>{text || 'Describe your Pin…'}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 7 }}>
        <Av client={client} size={26} />
        <span style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>{id.shortName}</span>
      </div>
    </div>
  );
}

const PREVIEWS: Record<Platform, (p: PreviewProps) => ReactNode> = {
  instagram: IGPreview,
  x: XPreview,
  linkedin: LIPreview,
  facebook: FBPreview,
  tiktok: TTPreview,
  youtube: YTPreview,
  pinterest: PINPreview,
};

export function PlatformPreview({ platform, text, img, client }: { platform: Platform } & PreviewProps) {
  const C = PREVIEWS[platform];
  return <>{C({ text, img, client })}</>;
}

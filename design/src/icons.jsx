/* icons.jsx — UI icons + platform brand marks */

// ---- Generic line icon set ----
const ICONS = {
  grid:      'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  edit:      'M12 20h9 M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z',
  calendar:  'M3 4h18v18H3zM3 9h18 M8 2v4 M16 2v4',
  layers:    'M12 2 2 7l10 5 10-5zM2 12l10 5 10-5 M2 17l10 5 10-5',
  chart:     'M3 3v18h18 M7 14l3-4 4 3 5-7',
  inbox:     'M22 12h-6l-2 3h-4l-2-3H2 M5 5l-3 7v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3-7z',
  sparkle:   'M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8z',
  bell:      'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9 M13.7 21a2 2 0 0 1-3.4 0',
  search:    'M11 11m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0 M21 21l-4.3-4.3',
  plus:      'M12 5v14 M5 12h14',
  image:     'M3 3h18v18H3zM8.5 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M21 15l-5-5L5 21',
  clock:     'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0 M12 7v5l3 2',
  send:      'M22 2 11 13 M22 2l-7 20-4-9-9-4z',
  smile:     'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0 M8 14s1.5 2 4 2 4-2 4-2 M9 9h.01 M15 9h.01',
  hash:      'M4 9h16 M4 15h16 M10 3 8 21 M16 3l-2 18',
  link:      'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1 M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1',
  globe:     'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0 M3 12h18 M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18',
  check:     'M20 6 9 17l-5-5',
  checkCircle:'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0 M8.5 12l2.5 2.5 4.5-5',
  chevL:     'M15 18l-6-6 6-6',
  chevR:     'M9 18l6-6-6-6',
  chevD:     'M6 9l6 6 6-6',
  arrowUp:   'M12 19V5 M5 12l7-7 7 7',
  arrowDR:   'M7 7h10v10 M7 17 17 7',
  heart:     'M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z',
  comment:   'M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.9-.9L3 21l1.9-5a8.4 8.4 0 0 1-.9-3.9 8.4 8.4 0 0 1 8.4-8.4 8.4 8.4 0 0 1 8.6 7.3z',
  repeat:    'M17 1l4 4-4 4 M3 11V9a4 4 0 0 1 4-4h14 M7 23l-4-4 4-4 M21 13v2a4 4 0 0 1-4 4H3',
  eye:       'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  users:     'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M23 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8',
  bolt:      'M13 2 3 14h9l-1 8 10-12h-9z',
  settings:  'M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 0 1-4 0v-.1A1.6 1.6 0 0 0 7 19.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H3a2 2 0 0 1 0-4h.1A1.6 1.6 0 0 0 4.6 7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z',
  more:      'M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0 M19 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0 M5 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0',
  trash:     'M3 6h18 M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2 M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6',
  copy:      'M9 9h11v11H9zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
  filter:    'M22 3H2l8 9.5V19l4 2v-8.5z',
  play:      'M5 3l16 9-16 9z',
  pin:       'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z M12 10m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  wand:      'M15 4V2 M15 16v-2 M8 9h2 M20 9h2 M17.8 11.8 19 13 M15 9h0 M17.8 6.2 19 5 M3 21l9-9 M12.2 6.2 11 5',
  target:    'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0 M12 12m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0 M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0',
  refresh:   'M21 2v6h-6 M3 12a9 9 0 0 1 15-6.7L21 8 M3 22v-6h6 M21 12a9 9 0 0 1-15 6.7L3 16',
  star:      'M12 2l3 6.5 7 .9-5 4.8 1.3 7L12 18l-6.6 3.2L6.6 14l-5-4.8 7-.9z',
};

function Icon({ name, size = 18, stroke = 2, fill = false, style, className }) {
  const d = ICONS[name];
  if (!d) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'}
         stroke={fill ? 'none' : 'currentColor'} strokeWidth={stroke} strokeLinecap="round"
         strokeLinejoin="round" style={style} className={className} aria-hidden="true">
      {d.split(' M').map((seg, i) => <path key={i} d={(i ? 'M' : '') + seg} />)}
    </svg>
  );
}

// ---- Platforms ----
const PLATFORMS = {
  instagram: { label: 'Instagram', short: 'IG', color: '#E1306C',
    grad: 'linear-gradient(135deg,#FEDA75,#FA7E1E 28%,#D62976 58%,#962FBF 78%,#4F5BD5)' },
  x:         { label: 'X', short: 'X', color: '#18141F', grad: '#18141F' },
  linkedin:  { label: 'LinkedIn', short: 'LI', color: '#0A66C2', grad: '#0A66C2' },
  facebook:  { label: 'Facebook', short: 'FB', color: '#1877F2', grad: '#1877F2' },
  tiktok:    { label: 'TikTok', short: 'TT', color: '#18141F', grad: '#18141F' },
  youtube:   { label: 'YouTube', short: 'YT', color: '#FF0000', grad: '#FF0000' },
  pinterest: { label: 'Pinterest', short: 'PIN', color: '#E60023', grad: '#E60023' },
};
const PLATFORM_ORDER = ['instagram','x','linkedin','facebook','tiktok','youtube','pinterest'];

function PlatformGlyph({ platform, size = 16 }) {
  const s = size;
  const c = '#fff';
  switch (platform) {
    case 'instagram':
      return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.2"/>
        <circle cx="17.3" cy="6.7" r="1.1" fill={c} stroke="none"/></svg>;
    case 'x':
      return <svg width={s} height={s} viewBox="0 0 24 24" fill={c}>
        <path d="M17.5 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.5 3zm-1.1 16.1h1.7L7.7 4.8H5.9l10.5 14.3z"/></svg>;
    case 'linkedin':
      return <svg width={s} height={s} viewBox="0 0 24 24" fill={c}>
        <path d="M6.94 7.5A1.94 1.94 0 1 1 7 3.62a1.94 1.94 0 0 1-.06 3.88zM5.3 9h3.3v11H5.3zM10.6 9h3.16v1.5h.05c.44-.8 1.5-1.65 3.1-1.65 3.3 0 3.9 2.1 3.9 4.9V20h-3.3v-4.9c0-1.17 0-2.67-1.65-2.67s-1.9 1.27-1.9 2.58V20h-3.3z"/></svg>;
    case 'facebook':
      return <svg width={s} height={s} viewBox="0 0 24 24" fill={c}>
        <path d="M13.5 21v-7.5h2.5l.4-2.9h-2.9V8.7c0-.84.23-1.41 1.43-1.41h1.53V4.7c-.26-.04-1.18-.11-2.24-.11-2.22 0-3.74 1.36-3.74 3.85v2.15H8v2.9h2.51V21z"/></svg>;
    case 'tiktok':
      return <svg width={s} height={s} viewBox="0 0 24 24" fill={c}>
        <path d="M16.5 3c.3 2 1.5 3.4 3.5 3.6v2.5c-1.2.1-2.4-.2-3.5-.8v5.9c0 3.3-2.5 5.3-5.2 5.3A5 5 0 0 1 6 14.6c0-2.9 2.3-5 5.4-4.7v2.6a2.4 2.4 0 0 0-1-.2 2.3 2.3 0 0 0-.2 4.6c1.3 0 2.4-1 2.4-2.6V3z"/></svg>;
    case 'youtube':
      return <svg width={s} height={s} viewBox="0 0 24 24" fill={c}>
        <path d="M22.5 8.2a2.7 2.7 0 0 0-1.9-1.9C18.9 5.8 12 5.8 12 5.8s-6.9 0-8.6.5A2.7 2.7 0 0 0 1.5 8.2 28 28 0 0 0 1 12a28 28 0 0 0 .5 3.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 8.6.5 8.6.5s6.9 0 8.6-.5a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 23 12a28 28 0 0 0-.5-3.8zM9.9 15.3V8.7l5.7 3.3z"/></svg>;
    case 'pinterest':
      return <svg width={s} height={s} viewBox="0 0 24 24" fill={c}>
        <path d="M12.3 2C6.9 2 4 5.6 4 9.1c0 1.6.9 3.6 2.3 4.3.2.1.3 0 .4-.2l.3-1.2c0-.1 0-.2-.1-.4a3.7 3.7 0 0 1-.7-2.2 4.9 4.9 0 0 1 5.1-5c2.8 0 4.3 1.7 4.3 4 0 3-1.3 5.5-3.3 5.5-1.1 0-1.9-.9-1.6-2 .3-1.3.9-2.7.9-3.6 0-.8-.5-1.5-1.4-1.5-1.1 0-2 1.2-2 2.7 0 1 .3 1.6.3 1.6L7.7 19c-.3 1.5-.1 3.2 0 3.4 0 .1.2.1.2 0 .1-.1 1.6-2 2.1-3.8l.8-3c.4.7 1.5 1.4 2.6 1.4 3.5 0 5.8-3.1 5.8-7.3C19.2 4.6 16.5 2 12.3 2z"/></svg>;
    default: return null;
  }
}

function PlatformIcon({ platform, size = 34, ring = false }) {
  const p = PLATFORMS[platform];
  if (!p) return null;
  return (
    <span className="pf-ic" style={{
      width: size, height: size, background: p.grad,
      boxShadow: ring ? '0 0 0 3px var(--surface)' : 'none',
    }}>
      <PlatformGlyph platform={platform} size={size * 0.5} />
    </span>
  );
}

Object.assign(window, { Icon, ICONS, PLATFORMS, PLATFORM_ORDER, PlatformIcon, PlatformGlyph });

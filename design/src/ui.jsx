/* ui.jsx — shared presentational components */
const { Icon, PlatformIcon, PLATFORMS } = window;

function DeltaPill({ value, size = 'md' }) {
  const up = value >= 0;
  return (
    <span className={'chip ' + (up ? 'chip-green' : 'chip-red')}
      style={{ padding: size === 'sm' ? '3px 8px' : '5px 10px', fontSize: size === 'sm' ? 11 : 12 }}>
      <Icon name="arrowUp" size={12} stroke={2.6}
        style={{ transform: up ? 'none' : 'rotate(180deg)' }} />
      {Math.abs(value)}%
    </span>
  );
}

function Avatar({ initials, size = 36, bg = 'var(--brand)', color = '#18141F' }) {
  return <span className="avatar" style={{ width: size, height: size, background: bg, color, fontSize: size * 0.4 }}>{initials}</span>;
}

// Sparkline (filled area)
function MiniSpark({ data, color = 'var(--brand)', w = 132, h = 40 }) {
  const max = Math.max(...data), min = Math.min(...data);
  const rng = max - min || 1;
  const pts = data.map((v, i) => [ (i / (data.length - 1)) * w, h - ((v - min) / rng) * (h - 6) - 3 ]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const area = line + ` L${w} ${h} L0 ${h} Z`;
  const id = 'sp' + Math.round(pts[0][1]) + data.length + Math.round(max);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block', overflow: 'visible' }}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity="0.22" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </linearGradient></defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r="3.2" fill={color} />
    </svg>
  );
}

// Stacked bar chart for reach by platform
const STACK_KEYS = [
  { k: 'tt', label: 'TikTok',    color: '#18141F' },
  { k: 'ig', label: 'Instagram', color: '#FF74EC' },
  { k: 'x',  label: 'X',         color: '#8B8597' },
  { k: 'li', label: 'LinkedIn',  color: '#0A66C2' },
  { k: 'other', label: 'Other',  color: '#ECFF74' },
];
function StackedBars({ series, keys, height = 230 }) {
  const SK = keys && keys.length ? keys : STACK_KEYS;
  const totals = series.map(d => SK.reduce((s, k) => s + (d[k.k] || 0), 0));
  const max = Math.max(...totals, 1);
  const [hover, setHover] = React.useState(null);
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 7, height, padding: '0 2px' }}>
        {series.map((d, i) => {
          const total = totals[i];
          const isHover = hover === i;
          return (
            <div key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
                       height: '100%', gap: 2, position: 'relative', cursor: 'default' }}>
              {isHover && (
                <div style={{ position: 'absolute', bottom: `calc(${(total/max)*100}% + 10px)`, left: '50%',
                  transform: 'translateX(-50%)', background: 'var(--ink)', color: '#fff', fontSize: 11.5,
                  fontWeight: 600, padding: '5px 9px', borderRadius: 8, whiteSpace: 'nowrap', zIndex: 5,
                  boxShadow: 'var(--shadow-md)' }}>
                  {total}K reach
                </div>
              )}
              {SK.map(k => (
                <div key={k.k} style={{ height: `${((d[k.k]||0)/max)*100}%`, background: k.color,
                  borderRadius: 3, opacity: hover === null || isHover ? 1 : 0.4, transition: 'opacity .15s',
                  minHeight: (d[k.k] ? 2 : 0) }} />
              ))}
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 16, flexWrap: 'wrap' }}>
        {SK.map(k => (
          <span key={k.k} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ink-2)', fontWeight: 500 }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: k.color }} />{k.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// Donut for audience split
function Donut({ segments, size = 150, thickness = 22 }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const r = (size - thickness) / 2;
  const C = 2 * Math.PI * r;
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <g transform={`rotate(-90 ${size/2} ${size/2})`}>
        {segments.map((s, i) => {
          const frac = s.value / total;
          const dash = frac * C;
          const el = (
            <circle key={i} cx={size/2} cy={size/2} r={r} fill="none" stroke={s.color}
              strokeWidth={thickness} strokeDasharray={`${dash} ${C - dash}`}
              strokeDashoffset={-acc * C} strokeLinecap="butt" />
          );
          acc += frac;
          return el;
        })}
      </g>
    </svg>
  );
}

function SegTabs({ tabs, value, onChange }) {
  return (
    <div style={{ display: 'inline-flex', background: 'var(--surface-3)', borderRadius: 11, padding: 3, gap: 2 }}>
      {tabs.map(t => {
        const active = (t.value ?? t) === value;
        const label = t.label ?? t;
        return (
          <button key={t.value ?? t} onClick={() => onChange(t.value ?? t)}
            style={{ border: 'none', cursor: 'pointer', font: 'inherit', fontWeight: 600, fontSize: 13,
              padding: '7px 14px', borderRadius: 9, transition: 'all .15s',
              background: active ? 'var(--surface)' : 'transparent',
              color: active ? 'var(--ink-1)' : 'var(--ink-3)',
              boxShadow: active ? 'var(--shadow-sm)' : 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
            {t.icon && <Icon name={t.icon} size={15} />}{label}
          </button>
        );
      })}
    </div>
  );
}

function Swatch({ img, style, children }) {
  return (
    <div style={{ background: window.IMG_SWATCHES[img] || 'var(--surface-3)', ...style }}>{children}</div>
  );
}

Object.assign(window, { DeltaPill, Avatar, MiniSpark, StackedBars, STACK_KEYS, Donut, SegTabs, Swatch });

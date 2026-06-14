/* analytics.jsx — derive coherent per-client analytics from connected accounts */
const { PLATFORMS } = window;

function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function parseFollowers(s) {
  if (!s || s === '\u2014') return 0;
  const n = parseFloat(s);
  if (/M/i.test(s)) return n * 1e6;
  if (/K/i.test(s)) return n * 1e3;
  return n || 0;
}
function fmt(n) {
  n = Math.round(n);
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 2).replace(/\.?0+$/, '') + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'K';
  return String(n);
}
function fmtSigned(n) { return (n >= 0 ? '+' : '') + fmt(Math.abs(n)); }

// stack-chart colors per platform (dark ones nudged so they don't collide)
const PF_COLOR = { tiktok: '#18141F', instagram: '#FF74EC', x: '#8B8597', linkedin: '#0A66C2',
  facebook: '#1877F2', youtube: '#FF3B30', pinterest: '#E60023' };

const RANGE = { '7d': { days: 7, mult: 0.5, label: 'Last 7 days' }, '14d': { days: 14, mult: 1, label: 'Last 14 days' }, '30d': { days: 30, mult: 2.15, label: 'Last 30 days' } };

const POST_TEXTS = [
  'Behind the scenes from this week \u2728 tap to see how it all came together',
  'You asked, we delivered \u2014 here\u2019s what\u2019s new this month \uD83D\uDC47',
  'The response to this one blew us away. Thank you all \uD83D\uDE4F',
  'A little weekend inspiration to keep you going \u2728',
  'Big things happening \u2014 here\u2019s your first look \uD83D\uDC40',
  'This is why we love what we do. Swipe through \u2192',
];
const IMG_KEYS = ['grad-pink', 'grad-lime', 'grad-green', 'grad-violet', 'grad-blue', 'grad-sun'];

function clientAnalytics(client, range) {
  const R = RANGE[range] || RANGE['14d'];
  const rnd = mulberry(hashStr(client.id + range));
  const cc = window.clientContent ? window.clientContent(client) : null;
  const connected = client.accounts.filter(a => a.connected);
  const base = connected.reduce((s, a) => s + parseFollowers(a.followers), 0) || 5000;

  // platform weights by follower share
  const weights = {};
  connected.forEach(a => { weights[a.platform] = parseFollowers(a.followers) + base * 0.04; });
  const wsum = Object.values(weights).reduce((s, x) => s + x, 0) || 1;

  // ---- KPIs ----
  const engRate = 3.4 + rnd() * 5.2;
  const reach = base * (4 + rnd() * 6) * R.mult;
  const eng = reach * (engRate / 100) * (0.9 + rnd() * 0.3);
  const newFollowers = base * (0.03 + rnd() * 0.06) * R.mult;
  const d = () => Math.round((rnd() * 38 - 8) * 10) / 10;
  const spark = (up) => { let v = 20 + rnd() * 20; return Array.from({ length: 12 }, () => { v += (rnd() - (up ? 0.32 : 0.6)) * 9; return Math.max(6, v); }); };
  const kpis = [
    { key: 'reach', label: 'Total reach', value: fmt(reach), delta: Math.abs(d()) + 4, spark: spark(true) },
    { key: 'eng', label: 'Engagements', value: fmt(eng), delta: d(), spark: spark(true) },
    { key: 'followers', label: 'New followers', value: fmtSigned(newFollowers), delta: Math.abs(d()) + 6, spark: spark(true) },
    { key: 'rate', label: 'Engagement rate', value: engRate.toFixed(1) + '%', delta: Math.round((rnd() * 6 - 2.5) * 10) / 10, spark: spark(false) },
  ];

  // ---- stack keys (top 4 connected + Other) ----
  const sorted = connected.slice().sort((a, b) => parseFollowers(b.followers) - parseFollowers(a.followers));
  const top = sorted.slice(0, 4);
  const hasOther = sorted.length > 4;
  const stackKeys = top.map(a => ({ k: a.platform, label: PLATFORMS[a.platform].label, color: PF_COLOR[a.platform] || '#8B8597' }));
  if (hasOther) stackKeys.push({ k: 'other', label: 'Other', color: '#ECFF74' });

  // ---- reach series ----
  const points = R.days <= 7 ? R.days : R.days <= 14 ? R.days : 15;
  const dayReach = reach / points;
  const series = [];
  for (let i = 0; i < points; i++) {
    const trend = 0.7 + (i / points) * 0.6;
    const row = { d: 'D' + (i + 1) };
    let used = 0;
    stackKeys.forEach((sk, idx) => {
      if (sk.k === 'other') return;
      const w = (weights[sk.k] || base * 0.05) / wsum;
      const val = (dayReach * w * trend * (0.7 + rnd() * 0.6)) / 1000;
      row[sk.k] = Math.max(1, Math.round(val)); used += w;
    });
    if (hasOther) {
      const w = Math.max(0.04, 1 - used);
      row.other = Math.max(1, Math.round((dayReach * w * trend * (0.7 + rnd() * 0.6)) / 1000));
    }
    series.push(row);
  }

  // ---- platform breakdown ----
  const platformPerf = sorted.map(a => {
    const share = parseFollowers(a.followers) / (base || 1);
    const pr = reach * (0.12 + share * 0.7) * (0.7 + rnd() * 0.6);
    const pe = pr * (engRate / 100) * (0.7 + rnd() * 0.7);
    return { platform: a.platform, reach: fmt(pr), eng: fmt(pe), rate: (2.5 + rnd() * 6).toFixed(1) + '%', delta: Math.round((rnd() * 40 - 8)) };
  });

  // ---- audience ----
  let a1 = 22 + rnd() * 22, a2 = 28 + rnd() * 16, a3 = 12 + rnd() * 12, a4 = 6 + rnd() * 8;
  const at = a1 + a2 + a3 + a4;
  const audience = [
    { label: '18–24', value: Math.round(a1 / at * 100), color: '#FF74EC' },
    { label: '25–34', value: Math.round(a2 / at * 100), color: '#18141F' },
    { label: '35–44', value: Math.round(a3 / at * 100), color: '#24AF60' },
    { label: '45+', value: 0, color: '#ECFF74' },
  ];
  audience[3].value = 100 - audience[0].value - audience[1].value - audience[2].value;
  const fSplit = Math.round(40 + rnd() * 30);

  // ---- top posts (use this client's real authored posts when available) ----
  const realPosts = (cc && cc.posts && cc.posts.length) ? cc.posts : null;
  const topPosts = top.slice(0, 3).map((a, i) => {
    const rp = realPosts ? realPosts[i % realPosts.length] : null;
    return {
      platform: rp && rp.platforms && rp.platforms.length ? rp.platforms[0] : a.platform,
      text: rp ? rp.text : POST_TEXTS[Math.floor(rnd() * POST_TEXTS.length)],
      img: rp ? (rp.img || IMG_KEYS[i % IMG_KEYS.length]) : IMG_KEYS[Math.floor(rnd() * IMG_KEYS.length)],
      reach: fmt(reach * (0.05 + rnd() * 0.12)),
      likes: fmt(eng * (0.1 + rnd() * 0.2)),
      comments: fmt(eng * (0.01 + rnd() * 0.03)),
      when: ['2 days ago', '4 days ago', '1 week ago'][i] || 'recently',
    };
  });

  return {
    kpis, stackKeys, series, platformPerf, audience, topPosts,
    totalReach: fmt(reach), rangeLabel: R.label,
    meta: { fSplit, mSplit: 100 - fSplit, peakHour: ['6–8 PM', '11 AM–1 PM', '7–9 PM', '8–10 AM'][Math.floor(rnd() * 4)],
            topLocation: '🇺🇸 United States', connectedCount: connected.length },
  };
}

Object.assign(window, { clientAnalytics, fmt, parseFollowers });

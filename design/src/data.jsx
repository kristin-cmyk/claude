/* data.jsx — mock content for the prototype */

const ACCOUNTS = [
  { platform: 'instagram', handle: '@northwind.studio', followers: '48.2K' },
  { platform: 'x',         handle: '@northwind',         followers: '21.6K' },
  { platform: 'linkedin',  handle: 'Northwind Studio',   followers: '12.9K' },
  { platform: 'facebook',  handle: 'Northwind Studio',   followers: '9.4K'  },
  { platform: 'tiktok',    handle: '@northwind',         followers: '63.1K' },
  { platform: 'youtube',   handle: 'Northwind',          followers: '7.8K'  },
  { platform: 'pinterest', handle: 'Northwind',          followers: '4.1K'  },
];

const BRAND = { name: 'Northwind Studio', handle: '@northwind', initials: 'N' };

// ---------- Dashboard / analytics ----------
const KPIS = [
  { key: 'reach',    label: 'Total reach',     value: '1.24M', delta: +18.4, spark: [12,18,15,22,28,24,33,30,38,42,40,52] },
  { key: 'eng',      label: 'Engagements',     value: '86.3K', delta: +12.1, spark: [30,28,35,32,40,44,42,50,48,56,60,64] },
  { key: 'followers',label: 'New followers',   value: '+4,902',delta: +24.7, spark: [8,11,9,14,12,18,16,22,20,26,30,34] },
  { key: 'rate',     label: 'Engagement rate', value: '6.9%',  delta: -1.3,  spark: [44,42,46,40,43,38,41,39,42,37,40,36] },
];

const REACH_SERIES = [
  // 14 days, reach in thousands per platform stacked
  { d: 'Jun 1',  ig: 22, x: 9,  li: 6,  tt: 18, other: 5 },
  { d: 'Jun 2',  ig: 26, x: 11, li: 7,  tt: 16, other: 6 },
  { d: 'Jun 3',  ig: 24, x: 10, li: 8,  tt: 22, other: 5 },
  { d: 'Jun 4',  ig: 30, x: 12, li: 9,  tt: 28, other: 7 },
  { d: 'Jun 5',  ig: 28, x: 14, li: 7,  tt: 24, other: 6 },
  { d: 'Jun 6',  ig: 34, x: 13, li: 10, tt: 31, other: 8 },
  { d: 'Jun 7',  ig: 38, x: 16, li: 11, tt: 36, other: 7 },
  { d: 'Jun 8',  ig: 33, x: 15, li: 9,  tt: 33, other: 9 },
  { d: 'Jun 9',  ig: 41, x: 18, li: 12, tt: 40, other: 8 },
  { d: 'Jun 10', ig: 37, x: 17, li: 10, tt: 38, other: 10 },
  { d: 'Jun 11', ig: 45, x: 19, li: 13, tt: 44, other: 9 },
  { d: 'Jun 12', ig: 42, x: 21, li: 14, tt: 48, other: 11 },
  { d: 'Jun 13', ig: 52, x: 22, li: 13, tt: 51, other: 10 },
  { d: 'Jun 14', ig: 48, x: 20, li: 15, tt: 55, other: 12 },
];

const PLATFORM_PERF = [
  { platform: 'tiktok',    reach: '512K', eng: '34.2K', rate: '8.4%', delta: +31 },
  { platform: 'instagram', reach: '436K', eng: '28.7K', rate: '7.1%', delta: +14 },
  { platform: 'x',         reach: '148K', eng: '9.8K',  rate: '5.2%', delta: +6 },
  { platform: 'linkedin',  reach: '92K',  eng: '7.1K',  rate: '6.8%', delta: +21 },
  { platform: 'youtube',   reach: '38K',  eng: '3.4K',  rate: '4.1%', delta: -3 },
  { platform: 'facebook',  reach: '31K',  eng: '2.1K',  rate: '3.6%', delta: +2 },
];

const TOP_POSTS = [
  { platform: 'tiktok',    text: 'POV: you finally found a tool that posts everywhere at once ✨',
    img: 'grad-pink', reach: '212K', likes: '18.4K', comments: '942', when: '3 days ago' },
  { platform: 'instagram', text: 'Behind the scenes of our summer capsule shoot 🌅 swipe for the BTS',
    img: 'grad-lime', reach: '96K', likes: '7.2K', comments: '318', when: '5 days ago' },
  { platform: 'linkedin',  text: 'We grew our organic reach 3x in 90 days. Here\u2019s the exact playbook \u2192',
    img: 'grad-green', reach: '41K', likes: '1.9K', comments: '206', when: '1 week ago' },
];

// ---------- Posts (calendar + queue) ----------
const IMG_SWATCHES = {
  'grad-pink':  'linear-gradient(135deg,#FF74EC,#FF9D7A)',
  'grad-lime':  'linear-gradient(135deg,#ECFF74,#74FFC0)',
  'grad-green': 'linear-gradient(135deg,#24AF60,#74FFEC)',
  'grad-violet':'linear-gradient(135deg,#A974FF,#FF74EC)',
  'grad-blue':  'linear-gradient(135deg,#74B4FF,#74FFEC)',
  'grad-sun':   'linear-gradient(135deg,#FFCB74,#FF74A8)',
};

const POSTS = [
  { id: 'p1', status: 'scheduled', platforms: ['instagram','tiktok'], img: 'grad-pink',
    text: 'Drop day is here 🎉 The Solstice collection is live now \u2014 link in bio. Which piece is your favorite?',
    date: '2026-06-13', time: '09:30', label: 'Product launch' },
  { id: 'p2', status: 'scheduled', platforms: ['linkedin','x'], img: null,
    text: 'How we cut our content production time by 60% with a repeatable system. A short thread 🧵',
    date: '2026-06-13', time: '13:00', label: 'Thought leadership' },
  { id: 'p3', status: 'scheduled', platforms: ['instagram'], img: 'grad-sun',
    text: 'Golden hour never misses 🌇 Tap to shop the look.',
    date: '2026-06-14', time: '17:45', label: 'Lifestyle' },
  { id: 'p4', status: 'scheduled', platforms: ['x','linkedin','facebook'], img: 'grad-blue',
    text: 'We\u2019re hiring a Senior Brand Designer ✦ remote-first, async, and a team that ships. Details \u2192',
    date: '2026-06-15', time: '10:00', label: 'Hiring' },
  { id: 'p5', status: 'scheduled', platforms: ['tiktok','youtube'], img: 'grad-violet',
    text: '3 editing tricks that make any clip look pro. #2 changed everything for us.',
    date: '2026-06-16', time: '18:30', label: 'Education' },
  { id: 'p6', status: 'scheduled', platforms: ['pinterest','instagram'], img: 'grad-lime',
    text: 'Mood: soft mornings & matcha 🍵 Save this for your summer moodboard.',
    date: '2026-06-17', time: '08:15', label: 'Inspiration' },
  { id: 'p7', status: 'draft', platforms: ['instagram','x','linkedin'], img: 'grad-green',
    text: 'Case study: 3x organic reach in 90 days. Full breakdown dropping Friday.',
    date: '2026-06-18', time: '11:00', label: 'Case study' },
  { id: 'p8', status: 'scheduled', platforms: ['facebook'], img: null,
    text: 'Weekend sale starts now \u2014 25% off everything with code SUNNY25 ☀️',
    date: '2026-06-20', time: '09:00', label: 'Promo' },
  { id: 'p9', status: 'draft', platforms: ['tiktok'], img: 'grad-pink',
    text: 'Unboxing the Solstice collection (the packaging though 😍)',
    date: '2026-06-21', time: '19:00', label: 'Product' },
  { id: 'p10', status: 'scheduled', platforms: ['instagram','tiktok','pinterest'], img: 'grad-sun',
    text: 'Sunday reset routine that actually sticks ✨ save for later',
    date: '2026-06-22', time: '16:00', label: 'Lifestyle' },
];

// ---------- AI assistant ----------
const AI_PROMPTS = [
  'Write a launch caption for Instagram',
  'Best time to post on TikTok this week?',
  'Turn this into a LinkedIn thread',
  'Make it punchier and add emojis',
];

const AI_CAPTIONS = [
  'Drop day is officially here 🎉 The Solstice collection just went live and we cannot stop staring. Which piece is calling your name? ☀️',
  'New season, new glow ✨ Solstice is here — designed for soft mornings and golden evenings. Shop the full drop via the link in bio.',
  'It\u2019s live. ☀️ Meet Solstice — our brightest collection yet. Limited run, so don\u2019t sleep on it. Tap to shop.',
];

const BEST_TIMES = [
  { platform: 'instagram', time: '9:30 AM', score: 94 },
  { platform: 'tiktok',    time: '6:30 PM', score: 91 },
  { platform: 'linkedin',  time: '8:00 AM', score: 88 },
  { platform: 'x',         time: '12:00 PM',score: 82 },
];

Object.assign(window, {
  ACCOUNTS, BRAND, KPIS, REACH_SERIES, PLATFORM_PERF, TOP_POSTS,
  IMG_SWATCHES, POSTS, AI_PROMPTS, AI_CAPTIONS, BEST_TIMES,
});

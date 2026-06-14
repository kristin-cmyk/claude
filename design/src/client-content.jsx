/* client-content.jsx — per-client realistic content: scheduled posts, AI captions,
   prompts, best times, composer drafts. Keyed by client id. */

// post: { id, status:'scheduled'|'draft', platforms:[], img, text, date:'2026-06-DD', time:'HH:MM', label }

const CLIENT_CONTENT = {
  /* ---------------------------------------------------------------- */
  'trawick-homes': {
    hashtag: '#TrawickHomes',
    bestTimes: [
      { platform: 'facebook',  time: '8:00 AM',  score: 92 },
      { platform: 'instagram', time: '12:00 PM', score: 88 },
      { platform: 'pinterest', time: '8:30 PM',  score: 84 },
      { platform: 'youtube',   time: '6:00 PM',  score: 79 },
    ],
    prompts: [
      'Write a caption for a framing-progress photo',
      'Draft this week\u2019s client update post',
      'Best time to post a home tour on YouTube?',
      'Turn our 10-year warranty into a trust post',
    ],
    captions: [
      'Framing week \uD83C\uDFE1 Walls are up on our newest Jackson build and the views are *chef\u2019s kiss*. Swipe to watch a floor plan become a place to call home. #TrawickHomes #CustomHomeBuilder',
      'From dirt to dream \uD83C\uDF1F This week we framed a custom home that started as a sketch on Marshall\u2019s desk. One team, start to finish \u2014 that\u2019s the Trawick way. #CapeGirardeau',
      'There\u2019s a moment in every build when it stops being a blueprint and starts being home. \uD83C\uDFE1 This week, that moment. Swipe through. #CustomHomeBuilder #SEMO',
    ],
    composer: { text: 'Framing week \uD83C\uDFE1 This Jackson build is officially taking shape \u2014 walls up, views locked in. Swipe to watch a dream become a floor plan you can walk through. #TrawickHomes #CustomHomeBuilder #CapeGirardeau', img: 'grad-green', label: 'Build progress' },
    posts: [
      { id: 'th1', status: 'scheduled', platforms: ['instagram','facebook'], img: 'grad-green', date: '2026-06-13', time: '09:00', label: 'Build progress',
        text: 'Framing week \uD83C\uDFE1 This Jackson build is officially taking shape \u2014 walls up, views locked in. Swipe to watch a dream become a floor plan you can walk through.' },
      { id: 'th2', status: 'scheduled', platforms: ['facebook'], img: null, date: '2026-06-13', time: '16:00', label: 'Client update',
        text: 'Weekly update is in your inbox \uD83D\uDCE9 Every Trawick client gets a Friday recap \u2014 photos, what\u2019s next, and exactly where the budget stands. No surprises, ever.' },
      { id: 'th3', status: 'scheduled', platforms: ['instagram','pinterest'], img: 'grad-sun', date: '2026-06-15', time: '18:30', label: 'Finished home',
        text: 'Golden hour on the back porch of our latest custom build in Cape Girardeau \uD83C\uDF05 This is the view they\u2019ll have coffee to for the next 20 years.' },
      { id: 'th4', status: 'scheduled', platforms: ['youtube'], img: 'grad-blue', date: '2026-06-17', time: '12:00', label: 'Home tour',
        text: 'New on YouTube: a full walkthrough of the \u201CFamily & Flow\u201D floor plan \u2014 open kitchen, drop zone, and a pantry you\u2019ll actually want to show off. \uD83C\uDFA5' },
      { id: 'th5', status: 'scheduled', platforms: ['instagram','facebook'], img: 'grad-lime', date: '2026-06-19', time: '10:00', label: 'Trust',
        text: 'Why we put a 10-year structural warranty in writing: because building your home should feel exciting, not risky. \uD83E\uDD1D That\u2019s the Trawick promise.' },
      { id: 'th6', status: 'scheduled', platforms: ['pinterest','instagram'], img: 'grad-green', date: '2026-06-21', time: '08:30', label: 'Tips',
        text: 'Save this one \uD83D\uDCCC 7 questions to ask before you hire a custom home builder. #5 is the one most folks forget.' },
      { id: 'th7', status: 'draft', platforms: ['instagram','facebook','youtube'], img: 'grad-sun', date: '2026-06-24', time: '11:00', label: 'Founder story',
        text: 'Meet Marshall \uD83D\uDC4B The why behind Trawick Homes \u2014 and the reason we treat every build like our own family is moving in.' },
      { id: 'th8', status: 'draft', platforms: ['facebook'], img: null, date: '2026-06-26', time: '09:30', label: 'Lead gen',
        text: 'Now booking 2026 builds across Southeast Missouri & Ocala, FL. Free planning call \u2014 let\u2019s talk land, budget, and timeline. \uD83D\uDCDE' },
    ],
  },

  /* ---------------------------------------------------------------- */
  'topshelf-effingham': {
    hashtag: '#TopShelfEffingham',
    bestTimes: [
      { platform: 'instagram', time: '5:00 PM',  score: 90 },
      { platform: 'facebook',  time: '6:30 PM',  score: 88 },
    ],
    prompts: [
      'Write a new-arrival post for a bourbon drop',
      'Draft a weekend drive-thru promo',
      'Caption for an in-store tasting event',
      'Make this punchier for Instagram',
    ],
    captions: [
      '\uD83E\uDD43 It landed. A limited allocation of single-barrel bourbon just hit the shelf \u2014 and bottles like this don\u2019t sit long. Drive-thru\u2019s open till 10. Must be 21+. #TopShelfEffingham',
      'Weekend, sorted. \uD83C\uDF7B Cold craft six-packs, a crisp ros\u00E9, and zero lines thanks to our drive-thru. We saved you the good stuff, Effingham.',
      'Staff pick of the week \uD83C\uDF77 This $18 C\u00F4tes du Rh\u00F4ne punches way above its price. Ask for it at the counter \u2014 thank us later. 21+',
    ],
    composer: { text: '\uD83E\uDD43 New on the shelf: a limited allocation of single-barrel bourbon just landed. When it\u2019s gone, it\u2019s gone \u2014 drive-thru\u2019s open till 10. Must be 21+. #TopShelfEffingham', img: 'grad-sun', label: 'New arrival' },
    posts: [
      { id: 'te1', status: 'scheduled', platforms: ['instagram','facebook'], img: 'grad-sun', date: '2026-06-13', time: '17:00', label: 'New arrival',
        text: '\uD83E\uDD43 New on the shelf: a limited allocation of single-barrel bourbon just landed. When it\u2019s gone, it\u2019s gone \u2014 drive-thru\u2019s open till 10. Must be 21+.' },
      { id: 'te2', status: 'scheduled', platforms: ['facebook'], img: 'grad-violet', date: '2026-06-14', time: '15:00', label: 'Weekend',
        text: 'Weekend game plan: cold craft six-packs, a crisp ros\u00E9, and zero lines thanks to our drive-thru. \uD83C\uDF7B See you this weekend, Effingham.' },
      { id: 'te3', status: 'scheduled', platforms: ['instagram'], img: 'grad-pink', date: '2026-06-17', time: '16:30', label: 'Staff pick',
        text: 'Wine Wednesday pick \uD83C\uDF77 Our staff is obsessed with this $18 C\u00F4tes du Rh\u00F4ne \u2014 punches way above its price. Ask for it at the counter.' },
      { id: 'te4', status: 'scheduled', platforms: ['instagram','facebook'], img: 'grad-blue', date: '2026-06-18', time: '12:00', label: 'Father\u2019s Day',
        text: 'Father\u2019s Day is Sunday \uD83D\uDC54 Skip the tie \u2014 we\u2019ll help you find a bottle he\u2019ll actually remember. Gift sets ready at the counter, drive-thru if you\u2019re in a hurry. 21+' },
      { id: 'te5', status: 'scheduled', platforms: ['instagram','facebook'], img: 'grad-green', date: '2026-06-19', time: '17:00', label: 'Event',
        text: '\uD83C\uDF9F\uFE0F In-store tasting this Friday, 5\u20137pm. Three Kentucky bourbons, no charge, all good company. Tag the friend you\u2019re bringing. 21+' },
      { id: 'te6', status: 'scheduled', platforms: ['facebook'], img: null, date: '2026-06-21', time: '11:00', label: 'Community',
        text: '6,000+ labels and a small-town hello. That\u2019s the Top Shelf difference. What should we stock next? Drop a request \uD83D\uDC47' },
      { id: 'te7', status: 'draft', platforms: ['instagram'], img: 'grad-violet', date: '2026-06-26', time: '17:00', label: 'Engagement',
        text: 'POV: it\u2019s Friday and you found the one. \uD83C\uDF7E Tell us your go-to weekend pour. 21+' },
    ],
  },

  /* ---------------------------------------------------------------- */
  'topshelf-godfrey': {
    hashtag: '#TopShelfGodfrey',
    bestTimes: [
      { platform: 'instagram', time: '5:00 PM', score: 89 },
      { platform: 'facebook',  time: '6:00 PM', score: 87 },
    ],
    prompts: [
      'Write a weekend promo for the Godfrey store',
      'Caption a new bourbon allocation',
      'Draft a summer cocktail-ingredients post',
      'Make this friendlier and local',
    ],
    captions: [
      'Godfrey, your weekend starts here \uD83C\uDF7B Fresh craft arrivals, chilled and ready. Swing by \u2014 we saved you the good stuff. 21+ #TopShelfGodfrey',
      '\uD83E\uDD43 Bourbon hunters \u2014 a fresh allocation just hit the Godfrey shelves. First come, first pour. Must be 21+.',
      'Big city selection, small town hello. 6,000+ labels between Godfrey & Effingham. What are we pouring for you this weekend? 21+',
    ],
    composer: { text: 'Godfrey, your weekend starts here \uD83C\uDF7B Fresh craft arrivals, chilled and ready. Swing by \u2014 we saved you the good stuff. Must be 21+. #TopShelfGodfrey', img: 'grad-violet', label: 'Weekend' },
    posts: [
      { id: 'tg1', status: 'scheduled', platforms: ['instagram','facebook'], img: 'grad-violet', date: '2026-06-13', time: '16:30', label: 'Weekend',
        text: 'Godfrey, your weekend starts here \uD83C\uDF7B Fresh craft arrivals, chilled and ready. Swing by \u2014 we saved you the good stuff. 21+' },
      { id: 'tg2', status: 'scheduled', platforms: ['facebook'], img: 'grad-sun', date: '2026-06-15', time: '17:00', label: 'New arrival',
        text: '\uD83E\uDD43 Bourbon hunters \u2014 a fresh allocation just hit the Godfrey shelves. First come, first pour. Must be 21+.' },
      { id: 'tg3', status: 'scheduled', platforms: ['instagram'], img: 'grad-pink', date: '2026-06-18', time: '15:30', label: 'Seasonal',
        text: 'Summer sipping season \uD83C\uDF79 Our staff lined up the patio-perfect bottles up front. Tell us your house cocktail \uD83D\uDC47 21+' },
      { id: 'tg4', status: 'scheduled', platforms: ['instagram','facebook'], img: 'grad-blue', date: '2026-06-20', time: '12:00', label: 'Brand',
        text: 'Big city selection, small town hello. 6,000+ labels between our Godfrey & Effingham shelves. What are we pouring for you this weekend? 21+' },
      { id: 'tg5', status: 'draft', platforms: ['facebook'], img: null, date: '2026-06-24', time: '11:00', label: 'Promo',
        text: 'Hosting this weekend? Let us build the bar. \uD83C\uDF77\uD83C\uDF7A Beer, wine, spirits, and mixers \u2014 one stop, zero stress. 21+' },
    ],
  },

  /* ---------------------------------------------------------------- */
  'trawick-homes-fl': {
    hashtag: '#TrawickHomesFL',
    bestTimes: [
      { platform: 'facebook',  time: '8:00 AM',  score: 90 },
      { platform: 'instagram', time: '12:30 PM', score: 86 },
    ],
    prompts: [
      'Announce we\u2019re now building in Ocala',
      'Write a build-on-your-land service post',
      'Caption a Florida sunset porch photo',
      'Introduce the Florida team',
    ],
    captions: [
      'Ocala, we\u2019re building here \uD83C\uDF34 The same Trawick promise \u2014 weekly updates, budget-honest contracts, 10-year warranty \u2014 now on your land in North Central Florida. #TrawickHomesFL',
      'Build-on-your-land in Marion County \uD83C\uDFE1 You\u2019ve got the acreage; we\u2019ve got the process. Let\u2019s design a home that fits the way you actually live.',
      'New state, same promise. \uD83E\uDD1D Clarity, care, and craftsmanship \u2014 now serving Ocala, Belleview & Dunnellon.',
    ],
    composer: { text: 'Ocala, we\u2019re building here \uD83C\uDF34 The same Trawick promise \u2014 weekly updates, budget-honest contracts, 10-year warranty \u2014 now on your land in North Central Florida. #TrawickHomesFL', img: 'grad-blue', label: 'Announcement' },
    posts: [
      { id: 'tf1', status: 'scheduled', platforms: ['instagram','facebook'], img: 'grad-blue', date: '2026-06-13', time: '10:00', label: 'Announcement',
        text: 'Ocala, we\u2019re building here \uD83C\uDF34 The same Trawick promise \u2014 weekly updates, budget-honest contracts, 10-year warranty \u2014 now on your land in North Central Florida.' },
      { id: 'tf2', status: 'scheduled', platforms: ['facebook'], img: 'grad-green', date: '2026-06-16', time: '12:00', label: 'Service',
        text: 'Build-on-your-land in Marion County \uD83C\uDFE1 You\u2019ve got the acreage; we\u2019ve got the process. Let\u2019s design a home that fits the way you actually live.' },
      { id: 'tf3', status: 'scheduled', platforms: ['instagram'], img: 'grad-sun', date: '2026-06-19', time: '18:00', label: 'Lifestyle',
        text: 'Florida sunsets hit different from your own back porch \uD83C\uDF05 Now booking custom builds across Ocala, Belleview & Dunnellon.' },
      { id: 'tf4', status: 'draft', platforms: ['instagram','facebook'], img: 'grad-lime', date: '2026-06-23', time: '11:00', label: 'Team',
        text: 'New state, same promise. \uD83E\uDD1D Meet the team bringing Trawick Homes to North Central Florida.' },
    ],
  },

  /* ---------------------------------------------------------------- */
  'nssc': {
    hashtag: '#NSSCVolleyball',
    bestTimes: [
      { platform: 'instagram', time: '7:00 PM', score: 92 },
      { platform: 'facebook',  time: '8:00 PM', score: 88 },
      { platform: 'x',         time: '12:00 PM', score: 76 },
    ],
    prompts: [
      'Write a tournament recap post',
      'Draft a summer camp registration post',
      'Caption a behind-the-scenes practice photo',
      'Reassure parents nervous about tryouts',
    ],
    captions: [
      'LET\u2019S GO 16 NIKE! \uD83C\uDFD0\uD83D\uDD25 Three matches, six sets, zero quit. Our girls opened the season with a statement. Full recap on the feed \uD83D\uDC40 #NSSCVolleyball',
      '\uD83D\uDCE3 Summer skills camp registration is OPEN. Ages 8\u201318, all levels \u2014 because opportunity shouldn\u2019t be reserved for \u201Celite\u201D only. Link in bio.',
      'Southeast Missouri\u2019s largest club. 25+ teams. 250+ athletes. One family. \uD83C\uDFD0 #NSSCVolleyball',
    ],
    composer: { text: 'LET\u2019S GO 16 NIKE! \uD83C\uDFD0\uD83D\uDD25 Three matches, six sets, zero quit. Our girls opened the season with a statement at the Stratman Ladder Series. Recap on the feed \uD83D\uDC40 #NSSCVolleyball', img: 'grad-pink', label: 'Match recap' },
    posts: [
      { id: 'ns1', status: 'scheduled', platforms: ['instagram','facebook'], img: 'grad-pink', date: '2026-06-13', time: '19:00', label: 'Match recap',
        text: 'LET\u2019S GO 16 NIKE! \uD83C\uDFD0\uD83D\uDD25 Three matches, six sets, zero quit. Our girls opened the season with a statement at the Stratman Ladder Series. Recap on the feed \uD83D\uDC40' },
      { id: 'ns2', status: 'scheduled', platforms: ['facebook'], img: 'grad-violet', date: '2026-06-14', time: '10:00', label: 'Registration',
        text: '\uD83D\uDCE3 Summer skills camp registration is OPEN. Ages 8\u201318, all levels \u2014 because opportunity shouldn\u2019t be reserved for \u201Celite\u201D only. Link in bio.' },
      { id: 'ns3', status: 'scheduled', platforms: ['instagram','x'], img: 'grad-blue', date: '2026-06-16', time: '17:00', label: 'Program',
        text: 'Every NSSC athlete gets their own Hudl account \uD83C\uDFA5 Every match becomes film to grow from. That\u2019s the Nike-sponsored difference.' },
      { id: 'ns4', status: 'scheduled', platforms: ['instagram','facebook'], img: 'grad-lime', date: '2026-06-18', time: '16:30', label: 'Behind the scenes',
        text: 'Dig. Set. Spike. Repeat. \uD83C\uDFD0 A look inside Sunday\u2019s practice \u2014 304 athletes, one gym, all heart.' },
      { id: 'ns5', status: 'scheduled', platforms: ['facebook','x'], img: null, date: '2026-06-20', time: '09:00', label: 'Parent resource',
        text: 'Tryout nerves? Totally normal. \uD83D\uDC9C Here\u2019s exactly what to expect so your athlete walks in confident. Read on the site \uD83D\uDC47' },
      { id: 'ns6', status: 'draft', platforms: ['instagram','facebook'], img: 'grad-pink', date: '2026-06-24', time: '12:00', label: 'Brand',
        text: 'Southeast Missouri\u2019s largest club. 25+ teams. 250+ athletes. One family. \uD83C\uDFD0 #NSSCVolleyball' },
      { id: 'ns7', status: 'draft', platforms: ['instagram'], img: 'grad-violet', date: '2026-06-26', time: '18:00', label: 'Spotlight',
        text: 'Senior spotlight coming this week \uD83C\uDF1F Tag a player who\u2019s leveled up this season.' },
    ],
  },

  /* ---------------------------------------------------------------- */
  'screen-guardians': {
    hashtag: '#ScreenGuardians',
    bestTimes: [
      { platform: 'instagram', time: '8:00 PM', score: 86 },
      { platform: 'facebook',  time: '7:30 PM', score: 84 },
      { platform: 'youtube',   time: '6:00 PM', score: 80 },
    ],
    prompts: [
      'Write a screen-free challenge post',
      'Caption a parenting reminder about modeling',
      'Draft a YouTube video announcement',
      'Make this warmer and less preachy',
    ],
    captions: [
      'Screen-Free Saturday challenge \uD83D\uDCF5 One morning. No screens. Just your people. Who\u2019s in? Drop a \uD83D\uDE4C to commit. #ScreenGuardians',
      'Your kids are watching how YOU use your phone. \uD83D\uDC40 The most powerful screen-time rule in your house is the one you model. Save this reminder.',
      'What we did instead of scrolling tonight \uD83C\uDF19 A 20-minute walk, a card game, and zero notifications missed. Your turn \u2014 what\u2019s your swap?',
    ],
    composer: { text: 'Screen-Free Saturday challenge \uD83D\uDCF5 One morning. No screens. Just your people. Who\u2019s in? Drop a \uD83D\uDE4C to commit. #ScreenGuardians', img: 'grad-blue', label: 'Challenge' },
    posts: [
      { id: 'sg1', status: 'scheduled', platforms: ['instagram','facebook'], img: 'grad-blue', date: '2026-06-13', time: '09:00', label: 'Challenge',
        text: 'Screen-Free Saturday challenge \uD83D\uDCF5 One morning. No screens. Just your people. Who\u2019s in? Drop a \uD83D\uDE4C to commit.' },
      { id: 'sg2', status: 'scheduled', platforms: ['youtube'], img: 'grad-green', date: '2026-06-16', time: '12:00', label: 'Video',
        text: 'New video: 3 small swaps that cut our family\u2019s screen time in half \u2014 without a single argument. \uD83C\uDFA5 Watch & try one tonight.' },
      { id: 'sg3', status: 'scheduled', platforms: ['instagram'], img: 'grad-violet', date: '2026-06-18', time: '17:00', label: 'Awareness',
        text: 'Your kids are watching how YOU use your phone. \uD83D\uDC40 The most powerful screen-time rule in your house is the one you model. Save this reminder.' },
      { id: 'sg4', status: 'scheduled', platforms: ['facebook','instagram'], img: 'grad-sun', date: '2026-06-20', time: '19:30', label: 'Community',
        text: 'What we did instead of scrolling tonight \uD83C\uDF19 A 20-minute walk, a card game, and zero notifications missed. Your turn \u2014 what\u2019s your swap?' },
      { id: 'sg5', status: 'draft', platforms: ['youtube','instagram'], img: 'grad-blue', date: '2026-06-24', time: '12:00', label: 'Story',
        text: 'The \u201Cphone basket at dinner\u201D experiment \u2014 7 days in. Here\u2019s what changed. \uD83E\uDDFA' },
    ],
  },

  /* ---------------------------------------------------------------- */
  'kristin-korn': {
    hashtag: '#SmallBusinessMarketing',
    bestTimes: [
      { platform: 'tiktok',    time: '7:00 PM',  score: 93 },
      { platform: 'instagram', time: '6:00 PM',  score: 90 },
      { platform: 'youtube',   time: '11:00 AM', score: 78 },
      { platform: 'facebook',  time: '1:00 PM',  score: 72 },
    ],
    prompts: [
      'Write a behind-the-scenes agency post',
      'Draft a content-batching tip for TikTok',
      'Caption a branding mindset post',
      'Turn a client win into a story post',
    ],
    captions: [
      'Behind the brand \u2728 A real look at what running social for 7 local businesses actually looks like. Save for the chaos-to-calm system \uD83D\uDC47 #SmallBusinessMarketing',
      'POV: you batch a month of content in one afternoon \u2615 Here\u2019s the exact 3-step flow that keeps every client on time.',
      'Your brand isn\u2019t your logo. It\u2019s the feeling people get when they see your name. \uD83D\uDC9B Let\u2019s make that feeling unforgettable.',
    ],
    composer: { text: 'Behind the brand \u2728 A real look at what a week running social for 7 local businesses actually looks like. Save for the chaos-to-calm system \uD83D\uDC47 #SmallBusinessMarketing', img: 'grad-pink', label: 'BTS' },
    posts: [
      { id: 'kk1', status: 'scheduled', platforms: ['instagram','tiktok'], img: 'grad-pink', date: '2026-06-13', time: '18:00', label: 'BTS',
        text: 'Behind the brand \u2728 A real look at what a week running social for 7 local businesses actually looks like. Save for the chaos-to-calm system \uD83D\uDC47' },
      { id: 'kk2', status: 'scheduled', platforms: ['tiktok'], img: 'grad-violet', date: '2026-06-15', time: '19:00', label: 'Tip',
        text: 'POV: you batch a month of content in one afternoon \u2615 Here\u2019s the exact 3-step flow. #SmallBusinessMarketing' },
      { id: 'kk3', status: 'scheduled', platforms: ['instagram'], img: 'grad-sun', date: '2026-06-17', time: '12:00', label: 'Mindset',
        text: 'Your brand isn\u2019t your logo. It\u2019s the feeling people get when they see your name. \uD83D\uDC9B Let\u2019s make that feeling unforgettable.' },
      { id: 'kk4', status: 'scheduled', platforms: ['youtube','instagram'], img: 'grad-blue', date: '2026-06-19', time: '11:00', label: 'Video',
        text: 'New on YouTube: how I plan a whole month of posts for a client in under 2 hours. \uD83C\uDFA5 (The template\u2019s free in the description.)' },
      { id: 'kk5', status: 'draft', platforms: ['instagram','tiktok'], img: 'grad-pink', date: '2026-06-23', time: '18:00', label: 'Story',
        text: 'Story time: the post I almost didn\u2019t publish that landed a client 40K views. \uD83D\uDCC8 Lesson? Hit post.' },
    ],
  },
};

// Generic fallback for newly-added clients with no authored content
const DEFAULT_CONTENT = {
  hashtag: '',
  bestTimes: [
    { platform: 'instagram', time: '9:30 AM', score: 88 },
    { platform: 'facebook',  time: '6:00 PM', score: 80 },
  ],
  prompts: [
    'Write a welcome / intro post',
    'Best time to post this week?',
    'Draft a promo for this client',
    'Make it punchier and add emojis',
  ],
  captions: [
    'Big things are coming \u2728 Hit follow so you don\u2019t miss what\u2019s next.',
    'New here? Welcome \uD83D\uDC4B Here\u2019s what we\u2019re all about \u2014 stick around.',
    'We\u2019re just getting started. Tap follow and come along for the ride \uD83D\uDE80',
  ],
  composer: { text: 'Write your first post for this client\u2026 \u270D\uFE0F', img: 'grad-violet', label: 'Draft' },
  posts: [],
};

function clientContent(client) {
  return (client && CLIENT_CONTENT[client.id]) || DEFAULT_CONTENT;
}
function clientPosts(client) {
  return clientContent(client).posts;
}

Object.assign(window, { CLIENT_CONTENT, DEFAULT_CONTENT, clientContent, clientPosts });

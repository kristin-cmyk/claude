/* clients-data.jsx — CORE Brand Marketing's real clients & their connected social accounts */

// each account: { platform, handle, followers, connected }
function acc(platform, handle, followers, connected) { return { platform, handle, followers, connected }; }
const NC = '\u2014'; // not connected placeholder

const CLIENTS = [
  {
    id: 'trawick-homes', name: 'Trawick Homes', initials: 'TH', type: 'Custom home builder · SE Missouri',
    color: 'linear-gradient(135deg,#1F8A4C,#9BE15D)', plan: 'Growth',
    accounts: [
      acc('facebook',  'Trawick Homes', '3.2K', true),
      acc('instagram', '@trawickhomes', '1K', true),
      acc('youtube',   'Trawick Homes', '480', true),
      acc('pinterest', 'trawickhomesmissouri', '620', true),
      acc('linkedin',  'Trawick Homes', NC, false),
      acc('x',         '@trawickhomes', NC, false),
      acc('tiktok',    '@trawickhomes', NC, false),
    ],
  },
  {
    id: 'topshelf-effingham', name: 'Top Shelf Effingham', initials: 'TE', type: 'Beer, wine & spirits · Effingham, IL',
    color: 'linear-gradient(135deg,#C9962E,#FF9D4E)', plan: 'Growth',
    accounts: [
      acc('facebook',  'Top Shelf Beer Wine & Spirits', '2.8K', true),
      acc('instagram', '@topshelfeffingham', '1.6K', true),
      acc('x',         '@topshelfeffingham', NC, false),
      acc('tiktok',    '@topshelfeffingham', NC, false),
      acc('youtube',   'Top Shelf Effingham', NC, false),
      acc('linkedin',  'Top Shelf Effingham', NC, false),
      acc('pinterest', 'Top Shelf Effingham', NC, false),
    ],
  },
  {
    id: 'topshelf-godfrey', name: 'Top Shelf Godfrey', initials: 'TG', type: 'Beer, wine & spirits · Godfrey, IL',
    color: 'linear-gradient(135deg,#A65BD6,#FF74EC)', plan: 'Growth',
    accounts: [
      acc('facebook',  'Top Shelf Godfrey', '1.9K', true),
      acc('instagram', '@topshelfgodfrey', '980', true),
      acc('x',         '@topshelfgodfrey', NC, false),
      acc('tiktok',    '@topshelfgodfrey', NC, false),
      acc('youtube',   'Top Shelf Godfrey', NC, false),
      acc('linkedin',  'Top Shelf Godfrey', NC, false),
      acc('pinterest', 'Top Shelf Godfrey', NC, false),
    ],
  },
  {
    id: 'trawick-homes-fl', name: 'Trawick Homes Florida', initials: 'TF', type: 'Custom home builder · Ocala, FL',
    color: 'linear-gradient(135deg,#2C74D6,#74D4FF)', plan: 'Starter',
    accounts: [
      acc('facebook',  'Trawick Homes Florida', '1.1K', true),
      acc('instagram', '@trawickhomesfl', '540', true),
      acc('youtube',   'Trawick Homes Florida', NC, false),
      acc('pinterest', 'Trawick Homes Florida', NC, false),
      acc('linkedin',  'Trawick Homes Florida', NC, false),
      acc('x',         '@trawickhomesfl', NC, false),
      acc('tiktok',    '@trawickhomesfl', NC, false),
    ],
  },
  {
    id: 'nssc', name: 'NSSC Volleyball Club', initials: 'NS', type: 'Youth volleyball club · Cape Girardeau',
    color: 'linear-gradient(135deg,#6D4AE0,#B074FF)', plan: 'Growth',
    accounts: [
      acc('facebook',  'NSSC Volleyball Club', '2.4K', true),
      acc('instagram', '@nsscvolleyball', '930', true),
      acc('x',         '@NSSCvolleyball', '110', true),
      acc('youtube',   'NSSC Volleyball', NC, false),
      acc('tiktok',    '@nsscvolleyball', NC, false),
      acc('linkedin',  'NSSC Volleyball Club', NC, false),
      acc('pinterest', 'NSSC Volleyball', NC, false),
    ],
  },
  {
    id: 'screen-guardians', name: 'The Screen Guardians', initials: 'SG', type: 'Digital-wellness movement',
    color: 'linear-gradient(135deg,#1F9E9A,#74D4FF)', plan: 'Trial',
    accounts: [
      acc('instagram', '@thescreenguardiansmovement', '2.1K', true),
      acc('facebook',  'The Screen Guardians', '1.3K', true),
      acc('youtube',   'Screen Guardians', '740', true),
      acc('tiktok',    '@thescreenguardians', NC, false),
      acc('x',         '@screenguardians', NC, false),
      acc('linkedin',  'The Screen Guardians', NC, false),
      acc('pinterest', 'The Screen Guardians', NC, false),
    ],
  },
  {
    id: 'kristin-korn', name: 'Kristin Korn', initials: 'KK', type: 'Personal brand · Marketing creator',
    color: 'linear-gradient(135deg,#FF9D5C,#FF74A8)', plan: 'Growth',
    accounts: [
      acc('tiktok',    '@kristinkorn', '6.1K', true),
      acc('instagram', '@kristinkorn', '4.2K', true),
      acc('facebook',  'Kristin Korn', '1.4K', true),
      acc('youtube',   'Kristin Korn', '320', true),
      acc('x',         '@kristinkorn', NC, false),
      acc('linkedin',  'Kristin Korn', NC, false),
      acc('pinterest', 'Kristin Korn', NC, false),
    ],
  },
];

function clientHandle(c) { const ig = c.accounts.find(a => a.platform === 'instagram'); return ig ? ig.handle : '@' + c.id; }
function connectedCount(c) { return c.accounts.filter(a => a.connected).length; }

Object.assign(window, { CLIENTS, clientHandle, connectedCount });

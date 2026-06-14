import '../bootstrap'; // load env/vault key before anything reads config
/**
 * Seed the dev datastore from CORE Brand Marketing's real client list
 * (mirrors the prototype's `clients-data.jsx`). Connected accounts get encrypted
 * mock tokens so publish-now/schedule work end-to-end under PUBLISH_BACKEND=mock.
 *
 * Run with: `npm run seed`
 */
import { randomUUID } from 'node:crypto';
import type { Account, Agency, Client, Platform, User } from '../domain';
import { saveTokens } from '../services/tokens';
import { store } from './index';
import type { SeedData } from './types';

const AGENCY_ID = 'core-brand-marketing';

interface SeedAccount {
  platform: Platform;
  handle: string;
  followers: string; // "3.2K" | "480" | "—"
  connected: boolean;
}

interface SeedClient {
  id: string;
  name: string;
  initials: string;
  type: string;
  plan: string;
  color: string;
  accounts: SeedAccount[];
}

const NC = '—';

const CLIENTS: SeedClient[] = [
  {
    id: 'trawick-homes', name: 'Trawick Homes', initials: 'TH', type: 'Custom home builder · SE Missouri',
    color: 'linear-gradient(135deg,#1F8A4C,#9BE15D)', plan: 'Growth',
    accounts: [
      { platform: 'facebook', handle: 'Trawick Homes', followers: '3.2K', connected: true },
      { platform: 'instagram', handle: '@trawickhomes', followers: '1K', connected: true },
      { platform: 'youtube', handle: 'Trawick Homes', followers: '480', connected: true },
      { platform: 'pinterest', handle: 'trawickhomesmissouri', followers: '620', connected: true },
      { platform: 'linkedin', handle: 'Trawick Homes', followers: NC, connected: false },
      { platform: 'x', handle: '@trawickhomes', followers: NC, connected: false },
      { platform: 'tiktok', handle: '@trawickhomes', followers: NC, connected: false },
    ],
  },
  {
    id: 'topshelf-effingham', name: 'Top Shelf Effingham', initials: 'TE', type: 'Beer, wine & spirits · Effingham, IL',
    color: 'linear-gradient(135deg,#C9962E,#FF9D4E)', plan: 'Growth',
    accounts: [
      { platform: 'facebook', handle: 'Top Shelf Beer Wine & Spirits', followers: '2.8K', connected: true },
      { platform: 'instagram', handle: '@topshelfeffingham', followers: '1.6K', connected: true },
      { platform: 'x', handle: '@topshelfeffingham', followers: NC, connected: false },
      { platform: 'tiktok', handle: '@topshelfeffingham', followers: NC, connected: false },
      { platform: 'youtube', handle: 'Top Shelf Effingham', followers: NC, connected: false },
      { platform: 'linkedin', handle: 'Top Shelf Effingham', followers: NC, connected: false },
      { platform: 'pinterest', handle: 'Top Shelf Effingham', followers: NC, connected: false },
    ],
  },
  {
    id: 'topshelf-godfrey', name: 'Top Shelf Godfrey', initials: 'TG', type: 'Beer, wine & spirits · Godfrey, IL',
    color: 'linear-gradient(135deg,#A65BD6,#FF74EC)', plan: 'Growth',
    accounts: [
      { platform: 'facebook', handle: 'Top Shelf Godfrey', followers: '1.9K', connected: true },
      { platform: 'instagram', handle: '@topshelfgodfrey', followers: '980', connected: true },
      { platform: 'x', handle: '@topshelfgodfrey', followers: NC, connected: false },
      { platform: 'tiktok', handle: '@topshelfgodfrey', followers: NC, connected: false },
      { platform: 'youtube', handle: 'Top Shelf Godfrey', followers: NC, connected: false },
      { platform: 'linkedin', handle: 'Top Shelf Godfrey', followers: NC, connected: false },
      { platform: 'pinterest', handle: 'Top Shelf Godfrey', followers: NC, connected: false },
    ],
  },
  {
    id: 'trawick-homes-fl', name: 'Trawick Homes Florida', initials: 'TF', type: 'Custom home builder · Ocala, FL',
    color: 'linear-gradient(135deg,#2C74D6,#74D4FF)', plan: 'Starter',
    accounts: [
      { platform: 'facebook', handle: 'Trawick Homes Florida', followers: '1.1K', connected: true },
      { platform: 'instagram', handle: '@trawickhomesfl', followers: '540', connected: true },
      { platform: 'youtube', handle: 'Trawick Homes Florida', followers: NC, connected: false },
      { platform: 'pinterest', handle: 'Trawick Homes Florida', followers: NC, connected: false },
      { platform: 'linkedin', handle: 'Trawick Homes Florida', followers: NC, connected: false },
      { platform: 'x', handle: '@trawickhomesfl', followers: NC, connected: false },
      { platform: 'tiktok', handle: '@trawickhomesfl', followers: NC, connected: false },
    ],
  },
  {
    id: 'nssc', name: 'NSSC Volleyball Club', initials: 'NS', type: 'Youth volleyball club · Cape Girardeau',
    color: 'linear-gradient(135deg,#6D4AE0,#B074FF)', plan: 'Growth',
    accounts: [
      { platform: 'facebook', handle: 'NSSC Volleyball Club', followers: '2.4K', connected: true },
      { platform: 'instagram', handle: '@nsscvolleyball', followers: '930', connected: true },
      { platform: 'x', handle: '@NSSCvolleyball', followers: '110', connected: true },
      { platform: 'youtube', handle: 'NSSC Volleyball', followers: NC, connected: false },
      { platform: 'tiktok', handle: '@nsscvolleyball', followers: NC, connected: false },
      { platform: 'linkedin', handle: 'NSSC Volleyball Club', followers: NC, connected: false },
      { platform: 'pinterest', handle: 'NSSC Volleyball', followers: NC, connected: false },
    ],
  },
  {
    id: 'screen-guardians', name: 'The Screen Guardians', initials: 'SG', type: 'Digital-wellness movement',
    color: 'linear-gradient(135deg,#1F9E9A,#74D4FF)', plan: 'Trial',
    accounts: [
      { platform: 'instagram', handle: '@thescreenguardiansmovement', followers: '2.1K', connected: true },
      { platform: 'facebook', handle: 'The Screen Guardians', followers: '1.3K', connected: true },
      { platform: 'youtube', handle: 'Screen Guardians', followers: '740', connected: true },
      { platform: 'tiktok', handle: '@thescreenguardians', followers: NC, connected: false },
      { platform: 'x', handle: '@screenguardians', followers: NC, connected: false },
      { platform: 'linkedin', handle: 'The Screen Guardians', followers: NC, connected: false },
      { platform: 'pinterest', handle: 'The Screen Guardians', followers: NC, connected: false },
    ],
  },
  {
    id: 'kristin-korn', name: 'Kristin Korn', initials: 'KK', type: 'Personal brand · Marketing creator',
    color: 'linear-gradient(135deg,#FF9D5C,#FF74A8)', plan: 'Growth',
    accounts: [
      { platform: 'tiktok', handle: '@kristinkorn', followers: '6.1K', connected: true },
      { platform: 'instagram', handle: '@kristinkorn', followers: '4.2K', connected: true },
      { platform: 'facebook', handle: 'Kristin Korn', followers: '1.4K', connected: true },
      { platform: 'youtube', handle: 'Kristin Korn', followers: '320', connected: true },
      { platform: 'x', handle: '@kristinkorn', followers: NC, connected: false },
      { platform: 'linkedin', handle: 'Kristin Korn', followers: NC, connected: false },
      { platform: 'pinterest', handle: 'Kristin Korn', followers: NC, connected: false },
    ],
  },
];

function parseFollowers(s: string): number | null {
  if (s === NC) return null;
  const m = s.match(/^([\d.]+)\s*([KkMm]?)$/);
  if (!m) return null;
  const n = Number(m[1]);
  const mult = m[2]?.toLowerCase() === 'k' ? 1000 : m[2]?.toLowerCase() === 'm' ? 1_000_000 : 1;
  return Math.round(n * mult);
}

export function buildSeed(): { data: SeedData; connectedAccountIds: string[] } {
  const agency: Agency = { id: AGENCY_ID, name: 'CORE Brand Marketing' };
  const users: User[] = [{ id: 'user-kristin', agencyId: AGENCY_ID, name: 'Kristin', role: 'admin' }];

  const clients: Client[] = [];
  const accounts: Account[] = [];
  const connectedAccountIds: string[] = [];

  for (const c of CLIENTS) {
    clients.push({
      id: c.id,
      agencyId: AGENCY_ID,
      name: c.name,
      type: c.type,
      plan: c.plan,
      color: c.color,
      initials: c.initials,
    });
    for (const a of c.accounts) {
      const id = `acct_${c.id}_${a.platform}`;
      accounts.push({
        id,
        clientId: c.id,
        platform: a.platform,
        handle: a.handle,
        followerCount: parseFollowers(a.followers),
        platformAccountId: a.connected ? `seed-${a.platform}-${c.id}` : null,
        status: a.connected ? 'connected' : 'disconnected',
      });
      if (a.connected) connectedAccountIds.push(id);
    }
  }

  return { data: { agency, users, clients, accounts }, connectedAccountIds };
}

export async function seed(): Promise<void> {
  const { data, connectedAccountIds } = buildSeed();
  await store.reset(data);

  // Give each connected account a mock token so the mock backend can publish.
  const sixtyDays = 60 * 24 * 60 * 60 * 1000;
  for (const accountId of connectedAccountIds) {
    await saveTokens(accountId, {
      accessToken: `seed-access-${randomUUID()}`,
      refreshToken: `seed-refresh-${randomUUID()}`,
      scopes: ['publish', 'read_insights'],
      expiresAt: Date.now() + sixtyDays,
      profile: { handle: '', followerCount: null, platformAccountId: '' },
    });
  }

  console.log(
    `[seed] ${data.clients.length} clients, ${data.accounts.length} accounts ` +
      `(${connectedAccountIds.length} connected with tokens).`,
  );
}

// Run when executed directly (`npm run seed`).
const isDirect = process.argv[1] && import.meta.url === `file://${process.argv[1]}`;
if (isDirect) {
  seed().then(
    () => process.exit(0),
    (e) => {
      console.error(e);
      process.exit(1);
    },
  );
}

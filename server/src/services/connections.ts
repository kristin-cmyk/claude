/**
 * Connections service — the real OAuth flow that replaces the prototype's fake
 * `ConnectModal` (README §4.1). Start → authorize URL; callback → exchange code,
 * fetch profile, persist account + encrypted tokens against (client, platform).
 *
 * The browser only ever learns "connected / handle / follower count" — never a
 * token (README §4.1, §7).
 */
import { randomBytes, createHash, randomUUID } from 'node:crypto';
import { config } from '../config';
import type { Account, Client, Platform } from '../domain';
import { getAdapter } from '../platforms/registry';
import { store } from '../store';
import { saveTokens } from './tokens';

/** Public, browser-safe view of an account (no tokens). */
export interface AccountView {
  platform: Platform;
  handle: string;
  followerCount: number | null;
  connected: boolean;
  status: Account['status'];
}

interface PendingOAuth {
  clientId: string;
  platform: Platform;
  redirectUri: string;
  codeVerifier: string;
  createdAt: number;
}

// Short-lived CSRF/PKCE state. In a multi-instance deployment this should live
// in Redis/DB with a TTL; in-memory is fine for a single dev process.
const pending = new Map<string, PendingOAuth>();
const STATE_TTL_MS = 10 * 60 * 1000;

function redirectUriFor(platform: Platform): string {
  return `${config.appBaseUrl}/oauth/${platform}/callback`;
}

function pkce(): { verifier: string; challenge: string } {
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
}

/** Build the provider authorize URL and remember the state for the callback. */
export async function startConnect(clientId: string, platform: Platform): Promise<{ url: string }> {
  const client = await store.getClient(clientId);
  if (!client) throw new Error(`Client ${clientId} not found`);

  const state = randomUUID();
  const redirectUri = redirectUriFor(platform);
  const { verifier, challenge } = pkce();
  pending.set(state, { clientId, platform, redirectUri, codeVerifier: verifier, createdAt: Date.now() });

  const url = getAdapter(platform).authorizeUrl({ state, redirectUri, codeChallenge: challenge });
  return { url };
}

/** Handle the OAuth callback: validate state, exchange code, persist. */
export async function completeConnect(
  platform: Platform,
  state: string,
  code: string,
): Promise<AccountView> {
  const p = pending.get(state);
  pending.delete(state);
  if (!p || p.platform !== platform) throw new Error('Invalid or expired OAuth state');
  if (Date.now() - p.createdAt > STATE_TTL_MS) throw new Error('OAuth state expired');

  const result = await getAdapter(platform).exchangeCode({
    code,
    redirectUri: p.redirectUri,
    codeVerifier: p.codeVerifier,
  });

  const existing = await store.getAccount(p.clientId, platform);
  const account: Account = {
    id: existing?.id ?? `acct_${randomUUID().slice(0, 8)}`,
    clientId: p.clientId,
    platform,
    handle: result.profile.handle,
    followerCount: result.profile.followerCount,
    platformAccountId: result.profile.platformAccountId,
    status: 'connected',
  };
  await store.upsertAccount(account);
  await saveTokens(account.id, result);

  return toView(account);
}

export async function disconnect(clientId: string, platform: Platform): Promise<void> {
  const account = await store.getAccount(clientId, platform);
  if (!account) return;
  // (Best-effort: a production version also calls the platform's token-revoke
  // endpoint before deleting.)
  await store.deleteToken(account.id);
  await store.upsertAccount({ ...account, status: 'disconnected' });
}

/** Browser-safe connection list for a client (drives the Connections page). */
export async function listAccountViews(client: Client): Promise<AccountView[]> {
  const accounts = await store.listAccounts(client.id);
  return accounts.map(toView);
}

function toView(a: Account): AccountView {
  return {
    platform: a.platform,
    handle: a.handle,
    followerCount: a.followerCount,
    connected: a.status === 'connected',
    status: a.status,
  };
}

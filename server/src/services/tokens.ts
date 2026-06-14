/**
 * Token service — the only module that decrypts OAuth tokens. Everything else
 * deals in account ids and connection status; raw tokens never travel further
 * than this boundary (README §4.1, §7).
 */
import type { Account, OAuthToken } from '../domain';
import { getAdapter } from '../platforms/registry';
import type { ConnectResult, PublishCredentials } from '../platforms/types';
import { decrypt, encrypt } from '../crypto/vault';
import { store } from '../store';

/** Persist a freshly-obtained token set for an account (encrypting secrets). */
export async function saveTokens(accountId: string, result: ConnectResult): Promise<void> {
  const token: OAuthToken = {
    accountId,
    accessTokenEnc: encrypt(result.accessToken),
    refreshTokenEnc: result.refreshToken ? encrypt(result.refreshToken) : null,
    scopes: result.scopes,
    expiresAt: result.expiresAt,
    updatedAt: Date.now(),
  };
  await store.putToken(token);
}

/** Decrypt an account's stored token set into usable credentials. */
export async function loadCredentials(account: Account): Promise<PublishCredentials | null> {
  const token = await store.getToken(account.id);
  if (!token) return null;
  return {
    accessToken: decrypt(token.accessTokenEnc),
    refreshToken: token.refreshTokenEnc ? decrypt(token.refreshTokenEnc) : null,
    platformAccountId: account.platformAccountId,
  };
}

const REFRESH_SKEW_MS = 5 * 60 * 1000; // refresh 5 min before actual expiry

export function isExpired(token: OAuthToken, now = Date.now()): boolean {
  return token.expiresAt != null && token.expiresAt - REFRESH_SKEW_MS <= now;
}

/**
 * Ensure an account has a valid (non-expired) access token, refreshing if
 * needed. Returns usable credentials, or null if the account isn't connected.
 * Marks the account `expired` if a refresh fails.
 */
export async function ensureValidCredentials(account: Account): Promise<PublishCredentials | null> {
  const token = await store.getToken(account.id);
  if (!token) return null;

  if (!isExpired(token)) {
    return loadCredentials(account);
  }

  // Token is expired (or about to) — run the refresh grant.
  const creds = await loadCredentials(account);
  if (!creds?.refreshToken) {
    await store.upsertAccount({ ...account, status: 'expired' });
    return null;
  }
  try {
    const refreshed = await getAdapter(account.platform).refresh(creds);
    await saveTokens(account.id, refreshed);
    return {
      accessToken: refreshed.accessToken,
      refreshToken: refreshed.refreshToken,
      platformAccountId: account.platformAccountId,
    };
  } catch {
    await store.upsertAccount({ ...account, status: 'expired' });
    return null;
  }
}

/**
 * Re-run the refresh grant for every connected account (the "Refresh tokens"
 * button, README §4.1). Also driven periodically by the background job.
 */
export async function refreshAllTokens(): Promise<{ accountId: string; ok: boolean; error?: string }[]> {
  const tokens = await store.listTokens();
  const results: { accountId: string; ok: boolean; error?: string }[] = [];
  for (const token of tokens) {
    const account = await store.getAccountById(token.accountId);
    if (!account) continue;
    const creds = await loadCredentials(account);
    if (!creds?.refreshToken) {
      results.push({ accountId: account.id, ok: false, error: 'no_refresh_token' });
      continue;
    }
    try {
      const refreshed = await getAdapter(account.platform).refresh(creds);
      await saveTokens(account.id, refreshed);
      if (account.status === 'expired') {
        await store.upsertAccount({ ...account, status: 'connected' });
      }
      results.push({ accountId: account.id, ok: true });
    } catch (e) {
      results.push({ accountId: account.id, ok: false, error: String(e) });
    }
  }
  return results;
}

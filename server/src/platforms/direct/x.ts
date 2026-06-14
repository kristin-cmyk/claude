/**
 * X (Twitter) — API v2 `POST /2/tweets` (README §4.5). Media is uploaded via the
 * media endpoint first, then referenced by id. OAuth 2.0 with PKCE. Note: v2
 * write access is paid/tiered with rate caps — confirm the agency's plan.
 */
import { config } from '../../config';
import type { Account, Platform } from '../../domain';
import { getJson, postForm, postJson } from '../http';
import {
  type ConnectResult,
  PublishError,
  type PublishContent,
  type PublishCredentials,
  type PublishResult,
} from '../types';
import { type AppCreds, DirectAdapterBase } from './base';

const API = 'https://api.twitter.com/2';
const OAUTH_AUTHORIZE = 'https://twitter.com/i/oauth2/authorize';
const OAUTH_TOKEN = 'https://api.twitter.com/2/oauth2/token';
const SCOPES = ['tweet.read', 'tweet.write', 'users.read', 'offline.access'];

export class XAdapter extends DirectAdapterBase {
  readonly platform: Platform = 'x';
  protected get app(): AppCreds {
    return config.oauthApps.x;
  }

  authorizeUrl(args: { state: string; redirectUri: string; codeChallenge?: string }): string {
    const app = this.requireConfigured();
    const u = new URL(OAUTH_AUTHORIZE);
    u.searchParams.set('response_type', 'code');
    u.searchParams.set('client_id', app.id);
    u.searchParams.set('redirect_uri', args.redirectUri);
    u.searchParams.set('scope', SCOPES.join(' '));
    u.searchParams.set('state', args.state);
    u.searchParams.set('code_challenge', args.codeChallenge ?? 'challenge');
    u.searchParams.set('code_challenge_method', args.codeChallenge ? 'S256' : 'plain');
    return u.toString();
  }

  async exchangeCode(args: { code: string; redirectUri: string; codeVerifier?: string }): Promise<ConnectResult> {
    const app = this.requireConfigured();
    const token = await postForm<{ access_token: string; refresh_token?: string; expires_in?: number }>(
      OAUTH_TOKEN,
      {
        grant_type: 'authorization_code',
        code: args.code,
        redirect_uri: args.redirectUri,
        code_verifier: args.codeVerifier ?? 'challenge',
        client_id: app.id,
      },
      { authorization: this.basicAuth() },
    );
    const me = await getJson<{ data: { id: string; username: string } }>(
      `${API}/users/me?user.fields=public_metrics`,
      { authorization: `Bearer ${token.access_token}` },
    );
    return this.toConnect(token, `@${me.data.username}`, me.data.id);
  }

  async refresh(creds: PublishCredentials): Promise<ConnectResult> {
    const app = this.requireConfigured();
    if (!creds.refreshToken) throw new PublishError('No refresh token for X', 'invalid_token');
    const token = await postForm<{ access_token: string; refresh_token?: string; expires_in?: number }>(
      OAUTH_TOKEN,
      { grant_type: 'refresh_token', refresh_token: creds.refreshToken, client_id: app.id },
      { authorization: this.basicAuth() },
    );
    return this.toConnect(token, '', creds.platformAccountId ?? '');
  }

  async publish(args: { account: Account; creds: PublishCredentials; content: PublishContent }): Promise<PublishResult> {
    this.requireConfigured();
    // Media upload (v1.1/v2 media endpoint) would happen here and yield media_ids.
    // Omitted: requires the elevated media-upload flow. Text post shown.
    const res = await postJson<{ data: { id: string } }>(
      `${API}/tweets`,
      { text: args.content.body },
      { authorization: `Bearer ${args.creds.accessToken}` },
    );
    return { platformPostId: res.data.id, url: `https://x.com/i/web/status/${res.data.id}` };
  }

  private basicAuth(): string {
    const { id, secret } = this.app;
    return `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`;
  }

  private toConnect(
    token: { access_token: string; refresh_token?: string; expires_in?: number },
    handle: string,
    accountId: string,
  ): ConnectResult {
    return {
      accessToken: token.access_token,
      refreshToken: token.refresh_token ?? null,
      scopes: SCOPES,
      expiresAt: token.expires_in ? Date.now() + token.expires_in * 1000 : null,
      profile: { handle, followerCount: null, platformAccountId: accountId },
    };
  }
}

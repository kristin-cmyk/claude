/**
 * Pinterest — API v5 create-pin (README §4.5). Requires an image AND a
 * destination link, plus a target board id per account. OAuth 2.0.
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

const API = 'https://api.pinterest.com/v5';
const OAUTH_AUTHORIZE = 'https://www.pinterest.com/oauth/';
const OAUTH_TOKEN = 'https://api.pinterest.com/v5/oauth/token';
const SCOPES = ['boards:read', 'pins:read', 'pins:write', 'user_accounts:read'];

export class PinterestAdapter extends DirectAdapterBase {
  readonly platform: Platform = 'pinterest';
  protected get app(): AppCreds {
    return config.oauthApps.pinterest;
  }

  authorizeUrl(args: { state: string; redirectUri: string }): string {
    const app = this.requireConfigured();
    const u = new URL(OAUTH_AUTHORIZE);
    u.searchParams.set('client_id', app.id);
    u.searchParams.set('redirect_uri', args.redirectUri);
    u.searchParams.set('response_type', 'code');
    u.searchParams.set('scope', SCOPES.join(','));
    u.searchParams.set('state', args.state);
    return u.toString();
  }

  async exchangeCode(args: { code: string; redirectUri: string }): Promise<ConnectResult> {
    const app = this.requireConfigured();
    const token = await postForm<PinToken>(
      OAUTH_TOKEN,
      { grant_type: 'authorization_code', code: args.code, redirect_uri: args.redirectUri },
      { authorization: this.basicAuth() },
    );
    const me = await getJson<{ username: string; follower_count?: number; id?: string }>(`${API}/user_account`, {
      authorization: `Bearer ${token.access_token}`,
    });
    // The first board is used as the default publish target; the UI can let the
    // user pick a board per account and store its id as platformAccountId.
    const boards = await getJson<{ items?: Array<{ id: string }> }>(`${API}/boards?page_size=1`, {
      authorization: `Bearer ${token.access_token}`,
    });
    const boardId = boards.items?.[0]?.id ?? '';
    return {
      accessToken: token.access_token,
      refreshToken: token.refresh_token ?? null,
      scopes: SCOPES,
      expiresAt: token.expires_in ? Date.now() + token.expires_in * 1000 : null,
      profile: { handle: me.username, followerCount: me.follower_count ?? null, platformAccountId: boardId },
    };
  }

  async refresh(creds: PublishCredentials): Promise<ConnectResult> {
    this.requireConfigured();
    if (!creds.refreshToken) throw new PublishError('No refresh token for Pinterest', 'invalid_token');
    const token = await postForm<PinToken>(
      OAUTH_TOKEN,
      { grant_type: 'refresh_token', refresh_token: creds.refreshToken },
      { authorization: this.basicAuth() },
    );
    return {
      accessToken: token.access_token,
      refreshToken: token.refresh_token ?? creds.refreshToken,
      scopes: SCOPES,
      expiresAt: token.expires_in ? Date.now() + token.expires_in * 1000 : null,
      profile: { handle: '', followerCount: null, platformAccountId: creds.platformAccountId ?? '' },
    };
  }

  async publish(args: { account: Account; creds: PublishCredentials; content: PublishContent }): Promise<PublishResult> {
    this.requireConfigured();
    const boardId = args.creds.platformAccountId ?? args.account.platformAccountId;
    if (!boardId) throw new PublishError('Missing Pinterest board id', 'platform_error');
    const image = args.content.media.find((m) => m.type === 'image');
    if (!image) throw new PublishError('Pinterest requires an image', 'media_required');
    if (!args.content.link) throw new PublishError('Pinterest requires a destination link', 'validation');

    const res = await postJson<{ id: string }>(
      `${API}/pins`,
      {
        board_id: boardId,
        link: args.content.link,
        description: args.content.body,
        media_source: { source_type: 'image_url', url: image.url },
      },
      { authorization: `Bearer ${args.creds.accessToken}` },
    );
    return { platformPostId: res.id, url: `https://pinterest.com/pin/${res.id}` };
  }

  private basicAuth(): string {
    const { id, secret } = this.app;
    return `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`;
  }
}

interface PinToken {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
}

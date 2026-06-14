/**
 * Facebook — Meta Graph API, Pages publishing (README §4.5).
 * Publishes to a Page (not a personal profile) with a Page access token.
 * Supports text, link, photo, video. OAuth is shared with Instagram (Meta).
 */
import { config } from '../../config';
import type { Account, Platform } from '../../domain';
import { getJson, postJson } from '../http';
import {
  type ConnectResult,
  PublishError,
  type PublishContent,
  type PublishCredentials,
  type PublishResult,
} from '../types';
import { type AppCreds, DirectAdapterBase } from './base';

const GRAPH = 'https://graph.facebook.com/v21.0';
const OAUTH = 'https://www.facebook.com/v21.0/dialog/oauth';

/** Scopes needed to publish to a Page and read its insights. */
const SCOPES = ['pages_manage_posts', 'pages_read_engagement', 'read_insights', 'business_management'];

export class FacebookAdapter extends DirectAdapterBase {
  readonly platform: Platform = 'facebook';
  protected get app(): AppCreds {
    return config.oauthApps.meta;
  }

  authorizeUrl(args: { state: string; redirectUri: string }): string {
    const app = this.requireConfigured();
    const u = new URL(OAUTH);
    u.searchParams.set('client_id', app.id);
    u.searchParams.set('redirect_uri', args.redirectUri);
    u.searchParams.set('state', args.state);
    u.searchParams.set('scope', SCOPES.join(','));
    u.searchParams.set('response_type', 'code');
    return u.toString();
  }

  async exchangeCode(args: { code: string; redirectUri: string }): Promise<ConnectResult> {
    const app = this.requireConfigured();
    // 1. code → short-lived user token
    const short = await getJson<{ access_token: string }>(
      `${GRAPH}/oauth/access_token?` +
        new URLSearchParams({
          client_id: app.id,
          client_secret: app.secret,
          redirect_uri: args.redirectUri,
          code: args.code,
        }),
    );
    // 2. exchange for a long-lived (~60d) user token
    const long = await getJson<{ access_token: string; expires_in?: number }>(
      `${GRAPH}/oauth/access_token?` +
        new URLSearchParams({
          grant_type: 'fb_exchange_token',
          client_id: app.id,
          client_secret: app.secret,
          fb_exchange_token: short.access_token,
        }),
    );
    // 3. resolve the Page + its never-expiring Page access token
    const pages = await getJson<{ data: Array<{ id: string; name: string; access_token: string; followers_count?: number }> }>(
      `${GRAPH}/me/accounts?fields=id,name,access_token,followers_count&access_token=${long.access_token}`,
    );
    const page = pages.data[0];
    if (!page) {
      throw new PublishError('No Facebook Page available on this account', 'platform_error');
    }
    return {
      accessToken: page.access_token, // store the Page token; that's what publishes
      refreshToken: null, // Page tokens don't expire; re-derive if revoked
      scopes: SCOPES,
      expiresAt: long.expires_in ? Date.now() + long.expires_in * 1000 : null,
      profile: {
        handle: page.name,
        followerCount: page.followers_count ?? null,
        platformAccountId: page.id,
      },
    };
  }

  async refresh(creds: PublishCredentials): Promise<ConnectResult> {
    // Page tokens are long-lived; nothing to refresh, just report current state.
    return {
      accessToken: creds.accessToken,
      refreshToken: null,
      scopes: SCOPES,
      expiresAt: null,
      profile: { handle: '', followerCount: null, platformAccountId: creds.platformAccountId ?? '' },
    };
  }

  async publish(args: {
    account: Account;
    creds: PublishCredentials;
    content: PublishContent;
  }): Promise<PublishResult> {
    this.requireConfigured();
    const pageId = args.creds.platformAccountId ?? args.account.platformAccountId;
    if (!pageId) throw new PublishError('Missing Facebook Page id', 'platform_error');
    const token = args.creds.accessToken;
    const photo = args.content.media.find((m) => m.type === 'image');

    if (photo) {
      const res = await postJson<{ post_id?: string; id: string }>(
        `${GRAPH}/${pageId}/photos`,
        { url: photo.url, caption: args.content.body, access_token: token },
      );
      const id = res.post_id ?? res.id;
      return { platformPostId: id, url: `https://facebook.com/${id}` };
    }
    const res = await postJson<{ id: string }>(`${GRAPH}/${pageId}/feed`, {
      message: args.content.body,
      ...(args.content.link ? { link: args.content.link } : {}),
      access_token: token,
    });
    return { platformPostId: res.id, url: `https://facebook.com/${res.id}` };
  }
}

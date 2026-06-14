/**
 * Instagram — Instagram Graph API (README §4.5). Requires an IG Business/Creator
 * account linked to a Facebook Page. Two-step publish: create a media container
 * from a PUBLIC image/video URL, then publish the container. No plain-text posts.
 * Long-lived tokens (~60d) that must be refreshed by the background job.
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
const SCOPES = ['instagram_basic', 'instagram_content_publish', 'pages_read_engagement', 'business_management'];

export class InstagramAdapter extends DirectAdapterBase {
  readonly platform: Platform = 'instagram';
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
    const short = await getJson<{ access_token: string }>(
      `${GRAPH}/oauth/access_token?` +
        new URLSearchParams({
          client_id: app.id,
          client_secret: app.secret,
          redirect_uri: args.redirectUri,
          code: args.code,
        }),
    );
    const long = await getJson<{ access_token: string; expires_in?: number }>(
      `${GRAPH}/oauth/access_token?` +
        new URLSearchParams({
          grant_type: 'fb_exchange_token',
          client_id: app.id,
          client_secret: app.secret,
          fb_exchange_token: short.access_token,
        }),
    );
    // Page → linked IG business account id.
    const pages = await getJson<{
      data: Array<{ id: string; access_token: string; instagram_business_account?: { id: string } }>;
    }>(`${GRAPH}/me/accounts?fields=id,access_token,instagram_business_account&access_token=${long.access_token}`);
    const page = pages.data.find((p) => p.instagram_business_account);
    const igId = page?.instagram_business_account?.id;
    if (!igId || !page) {
      throw new PublishError('No Instagram Business account linked to a Page', 'platform_error');
    }
    const profile = await getJson<{ username: string; followers_count?: number }>(
      `${GRAPH}/${igId}?fields=username,followers_count&access_token=${page.access_token}`,
    );
    return {
      accessToken: page.access_token,
      refreshToken: null,
      scopes: SCOPES,
      expiresAt: long.expires_in ? Date.now() + long.expires_in * 1000 : null,
      profile: {
        handle: `@${profile.username}`,
        followerCount: profile.followers_count ?? null,
        platformAccountId: igId,
      },
    };
  }

  async refresh(creds: PublishCredentials): Promise<ConnectResult> {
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
    const igId = args.creds.platformAccountId ?? args.account.platformAccountId;
    if (!igId) throw new PublishError('Missing Instagram account id', 'platform_error');
    const token = args.creds.accessToken;
    const media = args.content.media[0];
    if (!media) throw new PublishError('Instagram requires media', 'media_required');

    // Step 1 — create the media container from a public URL.
    const containerParams: Record<string, string> =
      media.type === 'video'
        ? { media_type: 'REELS', video_url: media.url, caption: args.content.body, access_token: token }
        : { image_url: media.url, caption: args.content.body, access_token: token };
    const container = await postJson<{ id: string }>(`${GRAPH}/${igId}/media`, containerParams);

    // (Video containers need a poll on `status_code=FINISHED` before publish;
    // omitted here — the scheduler can re-enqueue until ready.)

    // Step 2 — publish the container.
    const published = await postJson<{ id: string }>(`${GRAPH}/${igId}/media_publish`, {
      creation_id: container.id,
      access_token: token,
    });
    return { platformPostId: published.id };
  }
}

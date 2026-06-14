/**
 * TikTok — Content Posting API (README §4.5). Video-first. "direct post" vs
 * "upload to drafts" have different approval requirements; the app review
 * process is strict — start it early. OAuth 2.0 with PKCE.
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

const API = 'https://open.tiktokapis.com/v2';
const OAUTH_AUTHORIZE = 'https://www.tiktok.com/v2/auth/authorize/';
const OAUTH_TOKEN = 'https://open.tiktokapis.com/v2/oauth/token/';
const SCOPES = ['user.info.basic', 'video.publish', 'video.upload'];

export class TikTokAdapter extends DirectAdapterBase {
  readonly platform: Platform = 'tiktok';
  protected get app(): AppCreds {
    return config.oauthApps.tiktok;
  }

  authorizeUrl(args: { state: string; redirectUri: string; codeChallenge?: string }): string {
    const app = this.requireConfigured();
    const u = new URL(OAUTH_AUTHORIZE);
    u.searchParams.set('client_key', app.id);
    u.searchParams.set('response_type', 'code');
    u.searchParams.set('scope', SCOPES.join(','));
    u.searchParams.set('redirect_uri', args.redirectUri);
    u.searchParams.set('state', args.state);
    if (args.codeChallenge) {
      u.searchParams.set('code_challenge', args.codeChallenge);
      u.searchParams.set('code_challenge_method', 'S256');
    }
    return u.toString();
  }

  async exchangeCode(args: { code: string; redirectUri: string; codeVerifier?: string }): Promise<ConnectResult> {
    const app = this.requireConfigured();
    const token = await postForm<TikTokToken>(OAUTH_TOKEN, {
      client_key: app.id,
      client_secret: app.secret,
      code: args.code,
      grant_type: 'authorization_code',
      redirect_uri: args.redirectUri,
      ...(args.codeVerifier ? { code_verifier: args.codeVerifier } : {}),
    });
    const info = await getJson<{ data: { user: { display_name: string; follower_count?: number; open_id: string } } }>(
      `${API}/user/info/?fields=open_id,display_name,follower_count`,
      { authorization: `Bearer ${token.access_token}` },
    );
    return this.toConnect(token, `@${info.data.user.display_name}`, info.data.user.open_id, info.data.user.follower_count);
  }

  async refresh(creds: PublishCredentials): Promise<ConnectResult> {
    const app = this.requireConfigured();
    if (!creds.refreshToken) throw new PublishError('No refresh token for TikTok', 'invalid_token');
    const token = await postForm<TikTokToken>(OAUTH_TOKEN, {
      client_key: app.id,
      client_secret: app.secret,
      grant_type: 'refresh_token',
      refresh_token: creds.refreshToken,
    });
    return this.toConnect(token, '', creds.platformAccountId ?? '');
  }

  async publish(args: { account: Account; creds: PublishCredentials; content: PublishContent }): Promise<PublishResult> {
    this.requireConfigured();
    const video = args.content.media.find((m) => m.type === 'video');
    if (!video) throw new PublishError('TikTok requires a video', 'media_required');
    // Direct post from a public URL (PULL_FROM_URL). Returns a publish_id to poll.
    const res = await postJson<{ data: { publish_id: string } }>(
      `${API}/post/publish/video/init/`,
      {
        post_info: { title: args.content.body, privacy_level: 'PUBLIC_TO_EVERYONE' },
        source_info: { source: 'PULL_FROM_URL', video_url: video.url },
      },
      { authorization: `Bearer ${args.creds.accessToken}` },
    );
    return { platformPostId: res.data.publish_id };
  }

  private toConnect(token: TikTokToken, handle: string, accountId: string, followers?: number): ConnectResult {
    return {
      accessToken: token.access_token,
      refreshToken: token.refresh_token ?? null,
      scopes: SCOPES,
      expiresAt: token.expires_in ? Date.now() + token.expires_in * 1000 : null,
      profile: { handle, followerCount: followers ?? null, platformAccountId: accountId },
    };
  }
}

interface TikTokToken {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
}

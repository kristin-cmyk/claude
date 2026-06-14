/**
 * YouTube — Data API v3 `videos.insert` (resumable upload) (README §4.5).
 * The UI's 100-char limit maps to the video TITLE; the body is the description.
 * Heavy quota cost per upload. Google OAuth 2.0 with refresh tokens.
 */
import { config } from '../../config';
import type { Account, Platform } from '../../domain';
import { getJson, postForm } from '../http';
import {
  type ConnectResult,
  PublishError,
  type PublishContent,
  type PublishCredentials,
  type PublishResult,
} from '../types';
import { type AppCreds, DirectAdapterBase } from './base';

const OAUTH_AUTHORIZE = 'https://accounts.google.com/o/oauth2/v2/auth';
const OAUTH_TOKEN = 'https://oauth2.googleapis.com/token';
const UPLOAD = 'https://www.googleapis.com/upload/youtube/v3/videos';
const SCOPES = ['https://www.googleapis.com/auth/youtube.upload', 'https://www.googleapis.com/auth/youtube.readonly'];

export class YouTubeAdapter extends DirectAdapterBase {
  readonly platform: Platform = 'youtube';
  protected get app(): AppCreds {
    return config.oauthApps.google;
  }

  authorizeUrl(args: { state: string; redirectUri: string }): string {
    const app = this.requireConfigured();
    const u = new URL(OAUTH_AUTHORIZE);
    u.searchParams.set('client_id', app.id);
    u.searchParams.set('redirect_uri', args.redirectUri);
    u.searchParams.set('response_type', 'code');
    u.searchParams.set('scope', SCOPES.join(' '));
    u.searchParams.set('access_type', 'offline'); // get a refresh token
    u.searchParams.set('prompt', 'consent');
    u.searchParams.set('state', args.state);
    return u.toString();
  }

  async exchangeCode(args: { code: string; redirectUri: string }): Promise<ConnectResult> {
    const app = this.requireConfigured();
    const token = await postForm<GoogleToken>(OAUTH_TOKEN, {
      code: args.code,
      client_id: app.id,
      client_secret: app.secret,
      redirect_uri: args.redirectUri,
      grant_type: 'authorization_code',
    });
    const ch = await getJson<{ items?: Array<{ id: string; snippet: { title: string }; statistics?: { subscriberCount?: string } }> }>(
      'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true',
      { authorization: `Bearer ${token.access_token}` },
    );
    const channel = ch.items?.[0];
    return {
      accessToken: token.access_token,
      refreshToken: token.refresh_token ?? null,
      scopes: SCOPES,
      expiresAt: token.expires_in ? Date.now() + token.expires_in * 1000 : null,
      profile: {
        handle: channel?.snippet.title ?? 'YouTube channel',
        followerCount: channel?.statistics?.subscriberCount ? Number(channel.statistics.subscriberCount) : null,
        platformAccountId: channel?.id ?? '',
      },
    };
  }

  async refresh(creds: PublishCredentials): Promise<ConnectResult> {
    const app = this.requireConfigured();
    if (!creds.refreshToken) throw new PublishError('No refresh token for YouTube', 'invalid_token');
    const token = await postForm<GoogleToken>(OAUTH_TOKEN, {
      client_id: app.id,
      client_secret: app.secret,
      refresh_token: creds.refreshToken,
      grant_type: 'refresh_token',
    });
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
    const video = args.content.media.find((m) => m.type === 'video');
    if (!video) throw new PublishError('YouTube requires a video', 'media_required');
    const title = (args.content.title ?? args.content.body).slice(0, 100);

    // Resumable upload: initiate, then PUT the bytes streamed from the media URL.
    // The full byte-streaming step is intentionally left to the media service;
    // this issues the metadata-initiation call which returns the upload session.
    const initRes = await fetch(`${UPLOAD}?uploadType=resumable&part=snippet,status`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${args.creds.accessToken}`,
        'content-type': 'application/json',
        'X-Upload-Content-Type': 'video/*',
      },
      body: JSON.stringify({
        snippet: { title, description: args.content.body },
        status: { privacyStatus: 'public' },
      }),
    });
    if (!initRes.ok) {
      throw new PublishError(`YouTube upload init failed: ${initRes.status}`, 'platform_error', initRes.status >= 500);
    }
    const sessionUrl = initRes.headers.get('location');
    if (!sessionUrl) throw new PublishError('YouTube did not return an upload session', 'platform_error');
    // Stream bytes → sessionUrl (handled by media service) → returns the video id.
    const videoId = await this.streamUpload(sessionUrl, video.url);
    return { platformPostId: videoId, url: `https://youtu.be/${videoId}` };
  }

  /** PUT the video bytes to the resumable session and return the video id. */
  private async streamUpload(sessionUrl: string, mediaUrl: string): Promise<string> {
    const src = await fetch(mediaUrl);
    if (!src.ok || !src.body) throw new PublishError('Could not fetch source video', 'platform_error', true);
    // `duplex: 'half'` is required when streaming a request body in Node's fetch
    // but isn't in the DOM RequestInit type — widen via a cast.
    const put = await fetch(sessionUrl, {
      method: 'PUT',
      body: src.body,
      duplex: 'half',
    } as RequestInit & { duplex: 'half' });
    if (!put.ok) throw new PublishError(`YouTube upload failed: ${put.status}`, 'platform_error', put.status >= 500);
    const data = (await put.json()) as { id: string };
    return data.id;
  }
}

interface GoogleToken {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
}

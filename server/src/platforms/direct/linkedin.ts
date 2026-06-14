/**
 * LinkedIn — Posts API, publishing as an Organization (Page) for clients
 * (README §4.5). Requires the `w_organization_social` / `w_member_social`
 * scopes and app review. OAuth 2.0 authorization-code.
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

const API = 'https://api.linkedin.com';
const OAUTH_AUTHORIZE = 'https://www.linkedin.com/oauth/v2/authorization';
const OAUTH_TOKEN = 'https://www.linkedin.com/oauth/v2/accessToken';
const SCOPES = ['w_organization_social', 'r_organization_social', 'rw_organization_admin'];

export class LinkedInAdapter extends DirectAdapterBase {
  readonly platform: Platform = 'linkedin';
  protected get app(): AppCreds {
    return config.oauthApps.linkedin;
  }

  authorizeUrl(args: { state: string; redirectUri: string }): string {
    const app = this.requireConfigured();
    const u = new URL(OAUTH_AUTHORIZE);
    u.searchParams.set('response_type', 'code');
    u.searchParams.set('client_id', app.id);
    u.searchParams.set('redirect_uri', args.redirectUri);
    u.searchParams.set('state', args.state);
    u.searchParams.set('scope', SCOPES.join(' '));
    return u.toString();
  }

  async exchangeCode(args: { code: string; redirectUri: string }): Promise<ConnectResult> {
    const app = this.requireConfigured();
    const token = await postForm<{ access_token: string; expires_in?: number; refresh_token?: string }>(OAUTH_TOKEN, {
      grant_type: 'authorization_code',
      code: args.code,
      redirect_uri: args.redirectUri,
      client_id: app.id,
      client_secret: app.secret,
    });
    // The admin picks which Organization to publish as; resolve the first one.
    const orgs = await getJson<{ elements: Array<{ organizationalTarget: string }> }>(
      `${API}/v2/organizationAcls?q=roleAssignee&role=ADMINISTRATOR&projection=(elements*(organizationalTarget))`,
      { authorization: `Bearer ${token.access_token}`, 'X-Restli-Protocol-Version': '2.0.0' },
    );
    const orgUrn = orgs.elements[0]?.organizationalTarget ?? '';
    return {
      accessToken: token.access_token,
      refreshToken: token.refresh_token ?? null,
      scopes: SCOPES,
      expiresAt: token.expires_in ? Date.now() + token.expires_in * 1000 : null,
      profile: { handle: orgUrn, followerCount: null, platformAccountId: orgUrn },
    };
  }

  async refresh(creds: PublishCredentials): Promise<ConnectResult> {
    const app = this.requireConfigured();
    if (!creds.refreshToken) throw new PublishError('No refresh token for LinkedIn', 'invalid_token');
    const token = await postForm<{ access_token: string; expires_in?: number; refresh_token?: string }>(OAUTH_TOKEN, {
      grant_type: 'refresh_token',
      refresh_token: creds.refreshToken,
      client_id: app.id,
      client_secret: app.secret,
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
    const author = args.creds.platformAccountId ?? args.account.platformAccountId;
    if (!author) throw new PublishError('Missing LinkedIn organization URN', 'platform_error');
    // Text share via the UGC Posts API. (Image/video adds an assets-register step.)
    const res = await postJson<{ id?: string }>(
      `${API}/v2/ugcPosts`,
      {
        author,
        lifecycleState: 'PUBLISHED',
        specificContent: {
          'com.linkedin.ugc.ShareContent': {
            shareCommentary: { text: args.content.body },
            shareMediaCategory: 'NONE',
          },
        },
        visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' },
      },
      { authorization: `Bearer ${args.creds.accessToken}`, 'X-Restli-Protocol-Version': '2.0.0' },
    );
    const id = res.id ?? '';
    return { platformPostId: id, url: id ? `https://www.linkedin.com/feed/update/${id}` : undefined };
  }
}

/**
 * AggregatorAdapter — routes publishing through a Buffer/Hootsuite-style API
 * (e.g. Ayrshare) that has already cleared the platform app reviews
 * (README §4.5 reality check + §12.1). One adapter instance per platform, but
 * all of them talk to the same aggregator account/key.
 *
 * Trade-off vs direct: fastest path to a working v1 (no per-platform approvals),
 * at a per-post/per-profile fee and less control. Because it satisfies the same
 * `PlatformAdapter` interface, switching is a registry change — nothing else in
 * the engine differs.
 */
import { config } from '../config';
import type { Account, Platform } from '../domain';
import { postJson } from './http';
import {
  type ConnectResult,
  type PlatformAdapter,
  PublishError,
  type PublishContent,
  type PublishCredentials,
  type PublishResult,
} from './types';
import { validateForPlatform } from './validate';

/** Maps our platform ids to the aggregator's `platforms` values. */
const AGGREGATOR_PLATFORM: Record<Platform, string> = {
  instagram: 'instagram',
  x: 'twitter',
  linkedin: 'linkedin',
  facebook: 'facebook',
  tiktok: 'tiktok',
  youtube: 'youtube',
  pinterest: 'pinterest',
};

export class AggregatorAdapter implements PlatformAdapter {
  constructor(readonly platform: Platform) {}

  isConfigured(): boolean {
    return Boolean(config.aggregator.apiKey);
  }

  private requireKey(): string {
    if (!this.isConfigured()) {
      throw new PublishError('Aggregator API key not configured', 'not_configured');
    }
    return config.aggregator.apiKey;
  }

  /**
   * Aggregators connect accounts in their own hosted UI / linking flow, so the
   * OAuth methods point the user at that flow rather than a platform's endpoint.
   */
  authorizeUrl(args: { state: string }): string {
    return `${config.aggregator.baseUrl}/profiles/connect?platform=${AGGREGATOR_PLATFORM[this.platform]}&state=${args.state}`;
  }

  async exchangeCode(): Promise<ConnectResult> {
    throw new PublishError(
      'Aggregator accounts are linked in the aggregator dashboard, not via code exchange',
      'platform_error',
    );
  }

  async refresh(creds: PublishCredentials): Promise<ConnectResult> {
    // The aggregator manages token lifecycles; nothing to refresh on our side.
    return {
      accessToken: creds.accessToken,
      refreshToken: creds.refreshToken,
      scopes: [],
      expiresAt: null,
      profile: { handle: '', followerCount: null, platformAccountId: creds.platformAccountId ?? '' },
    };
  }

  async publish(args: {
    account: Account;
    creds: PublishCredentials;
    content: PublishContent;
  }): Promise<PublishResult> {
    const key = this.requireKey();
    const issues = validateForPlatform(this.platform, args.content);
    if (issues.length) throw new PublishError(issues.map((i) => i.message).join('; '), 'validation');

    const res = await postJson<{ id?: string; postIds?: Array<{ platform: string; id: string; postUrl?: string }> }>(
      `${config.aggregator.baseUrl}/post`,
      {
        post: args.content.body,
        platforms: [AGGREGATOR_PLATFORM[this.platform]],
        mediaUrls: args.content.media.map((m) => m.url),
        // The aggregator targets the right linked profile via this ref.
        profileKey: args.creds.accessToken || args.account.platformAccountId,
        ...(args.content.link ? { shortenLinks: true } : {}),
      },
      { authorization: `Bearer ${key}` },
    );
    const target = res.postIds?.find((p) => p.platform === AGGREGATOR_PLATFORM[this.platform]);
    return {
      platformPostId: target?.id ?? res.id ?? '',
      url: target?.postUrl,
    };
  }
}

/**
 * MockAdapter — a fully working in-memory adapter so the whole engine (publish
 * fan-out, scheduler, REST API) runs end-to-end with no external developer
 * apps, approvals, or network. This is the default backend and what the tests
 * exercise.
 *
 * It honors the same validation the real adapters do, simulates token expiry,
 * and can be told to fail deterministically (handle containing "fail-x" →
 * rate-limited) so partial-success paths are testable.
 */
import { randomUUID } from 'node:crypto';
import type { Account, Platform } from '../domain';
import {
  type ConnectResult,
  type PlatformAdapter,
  PublishError,
  type PublishContent,
  type PublishCredentials,
  type PublishResult,
} from './types';
import { validateForPlatform } from './validate';

const SIXTY_DAYS = 60 * 24 * 60 * 60 * 1000;

export class MockAdapter implements PlatformAdapter {
  constructor(readonly platform: Platform) {}

  isConfigured(): boolean {
    return true;
  }

  authorizeUrl(args: { state: string; redirectUri: string }): string {
    // Skip a real consent screen: redirect straight back to our own OAuth
    // callback with a fake code so the connect flow completes end-to-end in dev.
    const u = new URL(args.redirectUri);
    u.searchParams.set('state', args.state);
    u.searchParams.set('code', 'mock-auth-code');
    return u.toString();
  }

  async exchangeCode(): Promise<ConnectResult> {
    return this.fakeTokens(`@mock_${this.platform}`);
  }

  async refresh(_creds: PublishCredentials): Promise<ConnectResult> {
    return this.fakeTokens(`@mock_${this.platform}`);
  }

  async publish(args: {
    account: Account;
    creds: PublishCredentials;
    content: PublishContent;
  }): Promise<PublishResult> {
    const { account, creds, content } = args;

    // Same validation the real adapters rely on the service to have run.
    const issues = validateForPlatform(this.platform, content);
    if (issues.length) {
      throw new PublishError(issues.map((i) => i.message).join('; '), 'validation');
    }

    if (!creds.accessToken) {
      throw new PublishError('No access token', 'invalid_token');
    }

    // Deterministic failure hook for tests / demos.
    if (account.handle.includes('fail-rate')) {
      throw new PublishError('Simulated rate limit', 'rate_limited', true);
    }
    if (account.handle.includes('fail-token')) {
      throw new PublishError('Simulated invalid token', 'invalid_token');
    }

    return {
      platformPostId: `mock_${this.platform}_${randomUUID().slice(0, 8)}`,
      url: `https://mock.local/${this.platform}/p/${randomUUID().slice(0, 6)}`,
    };
  }

  private fakeTokens(handle: string): ConnectResult {
    return {
      accessToken: `mock-access-${randomUUID()}`,
      refreshToken: `mock-refresh-${randomUUID()}`,
      scopes: ['publish', 'read_insights'],
      expiresAt: Date.now() + SIXTY_DAYS,
      profile: {
        handle,
        followerCount: 0,
        platformAccountId: `mock-${this.platform}-${randomUUID().slice(0, 8)}`,
      },
    };
  }
}

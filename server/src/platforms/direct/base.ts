/**
 * Shared base for the "direct platform API" adapters (PUBLISH_BACKEND=direct).
 *
 * Each concrete adapter encodes the real OAuth endpoints, scopes, and publish
 * request shape for one platform (README §4.5). They are structurally complete
 * but every one of these platforms requires its own registered developer app
 * and — for several — app review and/or a paid tier before live calls succeed
 * (§4.5 reality check). When the relevant credentials are absent the adapter
 * reports `isConfigured() === false` and throws `not_configured`, so the engine
 * degrades cleanly instead of half-working.
 */
import type { Account, Platform } from '../../domain';
import {
  type ConnectResult,
  type PlatformAdapter,
  PublishError,
  type PublishContent,
  type PublishCredentials,
  type PublishResult,
} from '../types';

export interface AppCreds {
  id: string;
  secret: string;
}

export abstract class DirectAdapterBase implements PlatformAdapter {
  abstract readonly platform: Platform;
  protected abstract get app(): AppCreds;

  isConfigured(): boolean {
    return Boolean(this.app.id && this.app.secret);
  }

  protected requireConfigured(): AppCreds {
    if (!this.isConfigured()) {
      throw new PublishError(
        `${this.platform} adapter is not configured — set its OAuth app credentials`,
        'not_configured',
      );
    }
    return this.app;
  }

  abstract authorizeUrl(args: {
    state: string;
    redirectUri: string;
    codeChallenge?: string;
  }): string;

  abstract exchangeCode(args: {
    code: string;
    redirectUri: string;
    codeVerifier?: string;
  }): Promise<ConnectResult>;

  abstract refresh(creds: PublishCredentials): Promise<ConnectResult>;

  abstract publish(args: {
    account: Account;
    creds: PublishCredentials;
    content: PublishContent;
  }): Promise<PublishResult>;
}

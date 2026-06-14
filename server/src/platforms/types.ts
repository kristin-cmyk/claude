/**
 * The common interface every platform speaks (README §4.5: "Build behind a
 * common interface; don't branch inline"). Seven implementations, one shape.
 *
 * The same interface is implemented by:
 *   - the real per-platform adapters (`instagram.ts`, `x.ts`, …)  [PUBLISH_BACKEND=direct]
 *   - a single aggregator adapter (`aggregator.ts`)               [PUBLISH_BACKEND=aggregator]
 *   - the `MockAdapter` used in dev/tests                         [PUBLISH_BACKEND=mock]
 *
 * Because publish/connect/refresh are uniform, the §12.1 "direct vs aggregator"
 * decision is a one-line change in the registry — nothing else in the engine
 * cares which is wired in.
 */
import type { Account, MediaType, Platform } from '../domain';

/** A media item already uploaded to our CDN, addressable by public URL. */
export interface PublishMedia {
  url: string;
  type: MediaType;
  width?: number | null;
  height?: number | null;
}

/** Everything an adapter needs to create one post on one platform. */
export interface PublishContent {
  /** Post caption / body. */
  body: string;
  /** Title — required by YouTube (maps to the 100-char UI limit), else optional. */
  title?: string | null;
  media: PublishMedia[];
  /** Destination link — required by Pinterest, optional elsewhere. */
  link?: string | null;
}

/** Decrypted credentials handed to an adapter for a single call. */
export interface PublishCredentials {
  accessToken: string;
  refreshToken: string | null;
  /** The platform's id for the page/profile/board, when known. */
  platformAccountId: string | null;
}

export interface PublishResult {
  /** The platform's own id for the created post (stored for insights later). */
  platformPostId: string;
  /** Public permalink to the post, when the API returns one. */
  url?: string;
}

/** Result of (re)authorizing — what we persist against the account + vault. */
export interface ConnectResult {
  accessToken: string;
  refreshToken: string | null;
  scopes: string[];
  /** Epoch millis the access token expires, or null if non-expiring. */
  expiresAt: number | null;
  /** Profile fields the UI is allowed to see. */
  profile: {
    handle: string;
    followerCount: number | null;
    platformAccountId: string;
  };
}

/** A typed, classified failure so the publish service can decide on retries. */
export class PublishError extends Error {
  constructor(
    message: string,
    readonly code:
      | 'not_configured'
      | 'not_connected'
      | 'invalid_token'
      | 'rate_limited'
      | 'validation'
      | 'media_required'
      | 'platform_error',
    /** Whether retrying later might succeed (rate limits, transient 5xx). */
    readonly retryable: boolean = false,
  ) {
    super(message);
    this.name = 'PublishError';
  }
}

export interface PlatformAdapter {
  readonly platform: Platform;

  /** True when this adapter has the credentials/config it needs to operate. */
  isConfigured(): boolean;

  /**
   * Build the provider's OAuth authorization URL (authorization-code + PKCE).
   * `state` is an opaque CSRF token we persist and verify on callback.
   */
  authorizeUrl(args: { state: string; redirectUri: string; codeChallenge?: string }): string;

  /** Exchange an authorization code for tokens + profile (OAuth callback). */
  exchangeCode(args: {
    code: string;
    redirectUri: string;
    codeVerifier?: string;
  }): Promise<ConnectResult>;

  /** Re-run the refresh-token grant; returns fresh tokens + expiry. */
  refresh(creds: PublishCredentials): Promise<ConnectResult>;

  /** Create one post. Throws {@link PublishError} on any failure. */
  publish(args: {
    account: Account;
    creds: PublishCredentials;
    content: PublishContent;
  }): Promise<PublishResult>;
}

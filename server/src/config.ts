/**
 * Central configuration, read once from the environment.
 *
 * Anything secret (the vault key, OAuth client secrets, aggregator key) lives
 * here and ONLY here — the rest of the app reads from this object so there is a
 * single place that talks to `process.env`.
 */

export type PublishBackend = 'mock' | 'direct' | 'aggregator';

function str(name: string, fallback?: string): string {
  const v = process.env[name];
  if (v == null || v === '') {
    if (fallback !== undefined) return fallback;
    return '';
  }
  return v;
}

function int(name: string, fallback: number): number {
  const v = process.env[name];
  if (!v) return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function bool(name: string, fallback: boolean): boolean {
  const v = process.env[name];
  if (v == null || v === '') return fallback;
  return v === 'true' || v === '1';
}

export const config = {
  port: int('PORT', 4000),
  appBaseUrl: str('APP_BASE_URL', 'http://localhost:4000'),
  webBaseUrl: str('WEB_BASE_URL', 'http://localhost:3000'),

  tokenVaultKey: str('TOKEN_VAULT_KEY'),

  publishBackend: str('PUBLISH_BACKEND', 'mock') as PublishBackend,
  aggregator: {
    baseUrl: str('AGGREGATOR_BASE_URL', 'https://api.ayrshare.com/api'),
    apiKey: str('AGGREGATOR_API_KEY'),
  },

  scheduler: {
    tickMs: int('SCHEDULER_TICK_MS', 15000),
    enabled: bool('SCHEDULER_ENABLED', true),
  },

  /** Per-platform OAuth app credentials. Empty string = not configured. */
  oauthApps: {
    meta: { id: str('META_APP_ID'), secret: str('META_APP_SECRET') },
    x: { id: str('X_CLIENT_ID'), secret: str('X_CLIENT_SECRET') },
    linkedin: { id: str('LINKEDIN_CLIENT_ID'), secret: str('LINKEDIN_CLIENT_SECRET') },
    tiktok: { id: str('TIKTOK_CLIENT_KEY'), secret: str('TIKTOK_CLIENT_SECRET') },
    google: { id: str('GOOGLE_CLIENT_ID'), secret: str('GOOGLE_CLIENT_SECRET') },
    pinterest: { id: str('PINTEREST_APP_ID'), secret: str('PINTEREST_APP_SECRET') },
  },
} as const;

export type Config = typeof config;

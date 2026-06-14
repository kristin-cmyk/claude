/**
 * Adapter registry — the single place that decides which implementation backs
 * each platform, driven by `PUBLISH_BACKEND` (README §12.1). The rest of the
 * engine only ever asks the registry for `getAdapter(platform)`.
 */
import { config, type PublishBackend } from '../config';
import { type Platform, PLATFORMS } from '../domain';
import { AggregatorAdapter } from './aggregator';
import { FacebookAdapter } from './direct/facebook';
import { InstagramAdapter } from './direct/instagram';
import { LinkedInAdapter } from './direct/linkedin';
import { PinterestAdapter } from './direct/pinterest';
import { TikTokAdapter } from './direct/tiktok';
import { XAdapter } from './direct/x';
import { YouTubeAdapter } from './direct/youtube';
import { MockAdapter } from './mock';
import type { PlatformAdapter } from './types';

function buildDirect(): Record<Platform, PlatformAdapter> {
  return {
    instagram: new InstagramAdapter(),
    facebook: new FacebookAdapter(),
    x: new XAdapter(),
    linkedin: new LinkedInAdapter(),
    tiktok: new TikTokAdapter(),
    youtube: new YouTubeAdapter(),
    pinterest: new PinterestAdapter(),
  };
}

function buildFrom(make: (p: Platform) => PlatformAdapter): Record<Platform, PlatformAdapter> {
  return Object.fromEntries(PLATFORMS.map((p) => [p, make(p)])) as Record<Platform, PlatformAdapter>;
}

function build(backend: PublishBackend): Record<Platform, PlatformAdapter> {
  switch (backend) {
    case 'direct':
      return buildDirect();
    case 'aggregator':
      return buildFrom((p) => new AggregatorAdapter(p));
    case 'mock':
    default:
      return buildFrom((p) => new MockAdapter(p));
  }
}

let adapters = build(config.publishBackend);

export function getAdapter(platform: Platform): PlatformAdapter {
  return adapters[platform];
}

export function allAdapters(): PlatformAdapter[] {
  return PLATFORMS.map((p) => adapters[p]);
}

/** Test/seed hook to force a backend regardless of env. */
export function useBackend(backend: PublishBackend): void {
  adapters = build(backend);
}

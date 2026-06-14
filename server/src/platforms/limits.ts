/**
 * Per-platform publishing rules — the authoritative copy of the limits the
 * Composer already encodes (README §4.2). The front end validates for instant
 * feedback; the server re-validates because the client can't be trusted.
 */
import type { Platform } from '../domain';

export interface PlatformRules {
  /** Max characters for the body — except YouTube, where it's the title. */
  charLimit: number;
  /** Which field `charLimit` applies to. */
  charLimitField: 'body' | 'title';
  /** 'none' = text-only ok · 'image' / 'video' = at least one required. */
  mediaRequirement: 'none' | 'image' | 'video';
  /** Pinterest requires a destination link. */
  requiresLink: boolean;
  /** Whether plain text-only posts are allowed at all (IG/TikTok/YT: no). */
  allowsTextOnly: boolean;
}

export const PLATFORM_RULES: Record<Platform, PlatformRules> = {
  x: {
    charLimit: 280,
    charLimitField: 'body',
    mediaRequirement: 'none',
    requiresLink: false,
    allowsTextOnly: true,
  },
  instagram: {
    charLimit: 2200,
    charLimitField: 'body',
    mediaRequirement: 'image', // IG feed requires media; no plain-text posts
    requiresLink: false,
    allowsTextOnly: false,
  },
  linkedin: {
    charLimit: 3000,
    charLimitField: 'body',
    mediaRequirement: 'none',
    requiresLink: false,
    allowsTextOnly: true,
  },
  facebook: {
    charLimit: 5000,
    charLimitField: 'body',
    mediaRequirement: 'none',
    requiresLink: false,
    allowsTextOnly: true,
  },
  tiktok: {
    charLimit: 2200,
    charLimitField: 'body',
    mediaRequirement: 'video', // video-first
    requiresLink: false,
    allowsTextOnly: false,
  },
  youtube: {
    charLimit: 100, // the UI's 100-char limit maps to the video TITLE
    charLimitField: 'title',
    mediaRequirement: 'video',
    requiresLink: false,
    allowsTextOnly: false,
  },
  pinterest: {
    charLimit: 500,
    charLimitField: 'body',
    mediaRequirement: 'image', // image + destination link
    requiresLink: true,
    allowsTextOnly: false,
  },
};

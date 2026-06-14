// Platform display config + client-side publishing rules. Mirrors the server's
// PLATFORM_RULES (server/src/platforms/limits.ts) so the composer gives instant
// feedback; the server re-validates authoritatively.

export const PLATFORMS = [
  'instagram',
  'x',
  'linkedin',
  'facebook',
  'tiktok',
  'youtube',
  'pinterest',
] as const;

export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_ORDER: Platform[] = [...PLATFORMS];

export interface PlatformMeta {
  label: string;
  short: string;
  color: string;
  grad: string;
}

export const PLATFORM_META: Record<Platform, PlatformMeta> = {
  instagram: {
    label: 'Instagram',
    short: 'IG',
    color: '#E1306C',
    grad: 'linear-gradient(135deg,#FEDA75,#FA7E1E 28%,#D62976 58%,#962FBF 78%,#4F5BD5)',
  },
  x: { label: 'X', short: 'X', color: '#18141F', grad: '#18141F' },
  linkedin: { label: 'LinkedIn', short: 'LI', color: '#0A66C2', grad: '#0A66C2' },
  facebook: { label: 'Facebook', short: 'FB', color: '#1877F2', grad: '#1877F2' },
  tiktok: { label: 'TikTok', short: 'TT', color: '#18141F', grad: '#18141F' },
  youtube: { label: 'YouTube', short: 'YT', color: '#FF0000', grad: '#FF0000' },
  pinterest: { label: 'Pinterest', short: 'PIN', color: '#E60023', grad: '#E60023' },
};

export interface PlatformRules {
  charLimit: number;
  charLimitField: 'body' | 'title';
  mediaRequirement: 'none' | 'image' | 'video';
  requiresLink: boolean;
  allowsTextOnly: boolean;
}

export const PLATFORM_RULES: Record<Platform, PlatformRules> = {
  x: { charLimit: 280, charLimitField: 'body', mediaRequirement: 'none', requiresLink: false, allowsTextOnly: true },
  instagram: { charLimit: 2200, charLimitField: 'body', mediaRequirement: 'image', requiresLink: false, allowsTextOnly: false },
  linkedin: { charLimit: 3000, charLimitField: 'body', mediaRequirement: 'none', requiresLink: false, allowsTextOnly: true },
  facebook: { charLimit: 5000, charLimitField: 'body', mediaRequirement: 'none', requiresLink: false, allowsTextOnly: true },
  tiktok: { charLimit: 2200, charLimitField: 'body', mediaRequirement: 'video', requiresLink: false, allowsTextOnly: false },
  youtube: { charLimit: 100, charLimitField: 'title', mediaRequirement: 'video', requiresLink: false, allowsTextOnly: false },
  pinterest: { charLimit: 500, charLimitField: 'body', mediaRequirement: 'image', requiresLink: true, allowsTextOnly: false },
};

export function isPlatform(v: string): v is Platform {
  return (PLATFORMS as readonly string[]).includes(v);
}

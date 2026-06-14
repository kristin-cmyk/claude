/**
 * Per-platform content validation (README §4.2, step 1). Pure functions — no
 * I/O — so they're trivially unit-tested and reused by both the publish path
 * and a "dry-run / preflight" endpoint.
 */
import type { Platform } from '../domain';
import { PLATFORM_RULES } from './limits';
import type { PublishContent } from './types';

export interface ValidationIssue {
  platform: Platform;
  field: 'body' | 'title' | 'media' | 'link';
  message: string;
}

/** Validate one platform's content against its rules. Empty array = valid. */
export function validateForPlatform(
  platform: Platform,
  content: PublishContent,
): ValidationIssue[] {
  const rules = PLATFORM_RULES[platform];
  const issues: ValidationIssue[] = [];

  // ── character limit ──────────────────────────────────────────────────────
  const text = rules.charLimitField === 'title' ? (content.title ?? '') : content.body;
  // Count by code points so emoji/astral chars count as one, matching the UI.
  const len = [...text].length;
  if (len > rules.charLimit) {
    issues.push({
      platform,
      field: rules.charLimitField,
      message: `${rules.charLimitField} is ${len} chars; ${platform} allows ${rules.charLimit}`,
    });
  }

  // ── text-only / media requirement ────────────────────────────────────────
  const hasImage = content.media.some((m) => m.type === 'image');
  const hasVideo = content.media.some((m) => m.type === 'video');
  const hasAnyMedia = content.media.length > 0;

  if (!rules.allowsTextOnly && !hasAnyMedia) {
    issues.push({
      platform,
      field: 'media',
      message: `${platform} does not allow text-only posts; attach media`,
    });
  }
  if (rules.mediaRequirement === 'image' && !hasImage) {
    issues.push({ platform, field: 'media', message: `${platform} requires an image` });
  }
  if (rules.mediaRequirement === 'video' && !hasVideo) {
    issues.push({ platform, field: 'media', message: `${platform} requires a video` });
  }

  // ── destination link ─────────────────────────────────────────────────────
  if (rules.requiresLink && !content.link) {
    issues.push({ platform, field: 'link', message: `${platform} requires a destination link` });
  }

  // ── YouTube needs a real title, not just a body ──────────────────────────
  if (platform === 'youtube' && !(content.title ?? '').trim()) {
    issues.push({ platform, field: 'title', message: 'YouTube requires a video title' });
  }

  return issues;
}

/** True when content is publishable to the platform. */
export function isValidForPlatform(platform: Platform, content: PublishContent): boolean {
  return validateForPlatform(platform, content).length === 0;
}

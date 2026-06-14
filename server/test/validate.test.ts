import { describe, expect, it } from 'vitest';
import type { PublishContent } from '../src/platforms/types';
import { validateForPlatform } from '../src/platforms/validate';

const text = (s: string): PublishContent => ({ body: s, title: null, media: [], link: null });
const withImage = (s: string): PublishContent => ({
  body: s,
  title: null,
  media: [{ url: 'https://cdn.test/x.jpg', type: 'image' }],
  link: null,
});
const withVideo = (s: string): PublishContent => ({
  body: s,
  title: null,
  media: [{ url: 'https://cdn.test/x.mp4', type: 'video' }],
  link: null,
});

describe('character limits', () => {
  it('flags X over 280', () => {
    const issues = validateForPlatform('x', text('a'.repeat(281)));
    expect(issues.some((i) => i.field === 'body')).toBe(true);
  });

  it('allows X at exactly 280', () => {
    expect(validateForPlatform('x', text('a'.repeat(280)))).toEqual([]);
  });

  it('counts emoji as a single character', () => {
    // 280 emoji = 280 code points, should be allowed (not 2x for surrogate pairs).
    const issues = validateForPlatform('x', text('😀'.repeat(280)));
    expect(issues.some((i) => i.field === 'body')).toBe(false);
  });

  it('applies YouTube limit to the title, not the body', () => {
    const longTitle: PublishContent = {
      body: 'short',
      title: 'a'.repeat(101),
      media: [{ url: 'https://cdn.test/x.mp4', type: 'video' }],
      link: null,
    };
    expect(validateForPlatform('youtube', longTitle).some((i) => i.field === 'title')).toBe(true);
  });
});

describe('media requirements', () => {
  it('Instagram requires an image', () => {
    expect(validateForPlatform('instagram', text('hi')).some((i) => i.field === 'media')).toBe(true);
    expect(validateForPlatform('instagram', withImage('hi'))).toEqual([]);
  });

  it('TikTok requires a video', () => {
    expect(validateForPlatform('tiktok', withImage('hi')).some((i) => i.field === 'media')).toBe(true);
    expect(validateForPlatform('tiktok', withVideo('hi'))).toEqual([]);
  });

  it('Facebook/X/LinkedIn allow text-only', () => {
    expect(validateForPlatform('facebook', text('hi'))).toEqual([]);
    expect(validateForPlatform('x', text('hi'))).toEqual([]);
    expect(validateForPlatform('linkedin', text('hi'))).toEqual([]);
  });
});

describe('Pinterest', () => {
  it('requires an image and a destination link', () => {
    const noLink = withImage('pin it');
    expect(validateForPlatform('pinterest', noLink).some((i) => i.field === 'link')).toBe(true);

    const ok: PublishContent = { ...withImage('pin it'), link: 'https://example.com' };
    expect(validateForPlatform('pinterest', ok)).toEqual([]);
  });
});

describe('YouTube', () => {
  it('requires a non-empty title', () => {
    const noTitle: PublishContent = {
      body: 'desc',
      title: '   ',
      media: [{ url: 'https://cdn.test/x.mp4', type: 'video' }],
      link: null,
    };
    expect(validateForPlatform('youtube', noTitle).some((i) => i.field === 'title')).toBe(true);
  });
});

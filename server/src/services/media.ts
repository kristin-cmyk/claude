/**
 * Media service — the composer uploads media here and gets back a PUBLIC URL
 * (README §4.2 step 2, §5 "Media service"). Several platform APIs (Instagram,
 * Pinterest) require a public URL rather than a raw upload, so the canonical
 * flow is: bytes → object store/CDN → URL handed to the adapter.
 *
 * The dev implementation just records the asset and returns the given/derived
 * URL. Production swaps the body of `store-to-cdn` for an S3/GCS upload.
 */
import { randomUUID } from 'node:crypto';
import type { MediaAsset, MediaType } from '../domain';
import { store } from '../store';

export interface UploadInput {
  postId: string;
  /** A URL we can fetch from, or one already hosted on our CDN. */
  url: string;
  type: MediaType;
  width?: number | null;
  height?: number | null;
}

export async function attachMedia(input: UploadInput): Promise<MediaAsset> {
  const publicUrl = await storeToCdn(input.url);
  const asset: MediaAsset = {
    id: `media_${randomUUID().slice(0, 8)}`,
    postId: input.postId,
    url: publicUrl,
    type: input.type,
    width: input.width ?? null,
    height: input.height ?? null,
  };
  return store.addMedia(asset);
}

/**
 * Host media at a public URL WITHOUT linking it to a post yet — backs the
 * standalone `POST /media` endpoint (README §6) the composer calls before
 * submitting. Returns the CDN URL the composer then sends back on post create.
 */
export async function hostMedia(input: { url: string; type: MediaType }): Promise<{ url: string; type: MediaType }> {
  return { url: await storeToCdn(input.url), type: input.type };
}

/**
 * Place media on a publicly-reachable URL. Dev: pass-through. Production:
 * fetch/stream the bytes into the object store and return its CDN URL.
 */
async function storeToCdn(sourceUrl: string): Promise<string> {
  // TODO(prod): upload to S3/GCS and return the CDN URL.
  return sourceUrl;
}

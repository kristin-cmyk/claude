/**
 * Token vault — symmetric encryption for OAuth tokens at rest.
 *
 * README §4.1: "Tokens are secrets — encrypt at rest, never expose them to the
 * browser." This wraps AES-256-GCM (authenticated encryption) with a single
 * data key. The ciphertext format is:
 *
 *     v1.<iv_b64>.<authTag_b64>.<ciphertext_b64>
 *
 * The leading `v1` lets us rotate the scheme later. In production the key
 * should come from a KMS (envelope encryption), not a flat env var — the
 * interface here (`encrypt`/`decrypt`) stays the same.
 */
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto';
import { config } from '../config';

const ALGO = 'aes-256-gcm';
const IV_BYTES = 12; // standard nonce size for GCM
const KEY_BYTES = 32; // AES-256

let cachedKey: Buffer | null = null;

function loadKey(): Buffer {
  if (cachedKey) return cachedKey;
  const raw = config.tokenVaultKey;
  if (!raw) {
    throw new Error(
      'TOKEN_VAULT_KEY is not set. Generate one with: ' +
        'node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'base64\'))"',
    );
  }
  const key = Buffer.from(raw, 'base64');
  if (key.length !== KEY_BYTES) {
    throw new Error(
      `TOKEN_VAULT_KEY must decode to ${KEY_BYTES} bytes (got ${key.length}). ` +
        'It should be a base64-encoded 32-byte key.',
    );
  }
  cachedKey = key;
  return key;
}

/** Encrypt a UTF-8 string. Returns the versioned ciphertext envelope. */
export function encrypt(plaintext: string): string {
  const key = loadKey();
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGO, key, iv);
  const enc = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [
    'v1',
    iv.toString('base64'),
    tag.toString('base64'),
    enc.toString('base64'),
  ].join('.');
}

/** Decrypt an envelope produced by {@link encrypt}. Throws if tampered. */
export function decrypt(envelope: string): string {
  const key = loadKey();
  const parts = envelope.split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') {
    throw new Error('Malformed ciphertext envelope');
  }
  const [, ivB64, tagB64, dataB64] = parts;
  const iv = Buffer.from(ivB64!, 'base64');
  const tag = Buffer.from(tagB64!, 'base64');
  const data = Buffer.from(dataB64!, 'base64');
  const decipher = createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}

/** Constant-time string comparison (for OAuth `state` / webhook signatures). */
export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

/** True when a usable vault key is configured (used by health checks). */
export function vaultConfigured(): boolean {
  try {
    loadKey();
    return true;
  } catch {
    return false;
  }
}

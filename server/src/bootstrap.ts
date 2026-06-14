/**
 * Side-effecting bootstrap — MUST be the first import in any entrypoint, before
 * anything that reads `config`. Loads `.env` (Node's built-in loader, no dep)
 * and, for dev convenience, falls back to a fixed INSECURE vault key so the
 * server/seed run zero-config. Production always sets a real key.
 */
import { Buffer } from 'node:buffer';

try {
  // Node 20.12+/22: load .env into process.env if present.
  (process as unknown as { loadEnvFile?: (p?: string) => void }).loadEnvFile?.();
} catch {
  // No .env file — fine, rely on real environment / dev fallback below.
}

if (!process.env.TOKEN_VAULT_KEY) {
  process.env.TOKEN_VAULT_KEY = Buffer.alloc(32, 'corecast-dev').toString('base64');
  console.warn(
    '[bootstrap] TOKEN_VAULT_KEY not set — using an INSECURE fixed dev key. ' +
      'Never use this in production; set a real KMS-backed key.',
  );
}

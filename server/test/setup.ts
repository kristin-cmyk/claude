/**
 * Test setup — runs before any test module is imported, so these env vars are
 * in place by the time `config`/`store` read them. Uses the in-memory store and
 * mock publishing backend, with a fixed (test-only) vault key.
 */
import { Buffer } from 'node:buffer';

process.env.NODE_ENV = 'test';
process.env.CORECAST_STORE = 'memory';
process.env.PUBLISH_BACKEND = 'mock';
process.env.TOKEN_VAULT_KEY = Buffer.alloc(32, 'corecast-test').toString('base64');
process.env.SCHEDULER_ENABLED = 'false';

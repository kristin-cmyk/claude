/**
 * Store singleton. The whole app imports `store` from here; swapping the
 * file-backed dev store for a Prisma/Postgres one is a one-line change.
 */
import { JsonStore, MemoryStore } from './jsonStore';
import type { Store } from './types';

const DEV_DB_PATH = new URL('../../data/db.json', import.meta.url).pathname;

// Tests (and anything setting CORECAST_STORE=memory) use a non-persistent store.
const useMemory = process.env.CORECAST_STORE === 'memory' || process.env.NODE_ENV === 'test';

export const store: Store = useMemory ? new MemoryStore() : new JsonStore(DEV_DB_PATH);

export type { Store } from './types';

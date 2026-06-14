/**
 * File-backed implementation of {@link Store}. Holds everything in memory and
 * persists to a JSON file so the dev server keeps state across restarts with no
 * external database. Production should swap in a Prisma/Postgres store behind
 * the same interface (see `prisma/schema.prisma`).
 *
 * Writes are debounced-on-call (every mutation persists); fine for dev volumes,
 * not for production concurrency — which is exactly why the interface exists.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type {
  Account,
  Agency,
  Client,
  MediaAsset,
  Metric,
  OAuthToken,
  Platform,
  Post,
  PostStatus,
  PostTarget,
  User,
} from '../domain';
import type { SeedData, Store } from './types';

interface Db {
  agencies: Agency[];
  users: User[];
  clients: Client[];
  accounts: Account[];
  tokens: OAuthToken[];
  posts: Post[];
  targets: PostTarget[];
  media: MediaAsset[];
  metrics: Metric[];
}

function emptyDb(): Db {
  return {
    agencies: [],
    users: [],
    clients: [],
    accounts: [],
    tokens: [],
    posts: [],
    targets: [],
    media: [],
    metrics: [],
  };
}

export class JsonStore implements Store {
  private db: Db = emptyDb();

  constructor(private readonly path: string) {
    this.load();
  }

  private load(): void {
    if (!this.path) return; // in-memory mode (tests)
    try {
      const raw = readFileSync(this.path, 'utf8');
      this.db = { ...emptyDb(), ...(JSON.parse(raw) as Db) };
    } catch {
      this.db = emptyDb();
    }
  }

  private persist(): void {
    if (!this.path) return; // in-memory mode (tests)
    mkdirSync(dirname(this.path), { recursive: true });
    writeFileSync(this.path, JSON.stringify(this.db, null, 2));
  }

  // ── agencies / users / clients ────────────────────────────────────────────
  async getAgency(id: string): Promise<Agency | null> {
    return this.db.agencies.find((a) => a.id === id) ?? null;
  }
  async listClients(agencyId: string): Promise<Client[]> {
    return this.db.clients.filter((c) => c.agencyId === agencyId);
  }
  async getClient(id: string): Promise<Client | null> {
    return this.db.clients.find((c) => c.id === id) ?? null;
  }
  async getUser(id: string): Promise<User | null> {
    return this.db.users.find((u) => u.id === id) ?? null;
  }

  // ── accounts ──────────────────────────────────────────────────────────────
  async listAccounts(clientId: string): Promise<Account[]> {
    return this.db.accounts.filter((a) => a.clientId === clientId);
  }
  async getAccount(clientId: string, platform: Platform): Promise<Account | null> {
    return this.db.accounts.find((a) => a.clientId === clientId && a.platform === platform) ?? null;
  }
  async getAccountById(id: string): Promise<Account | null> {
    return this.db.accounts.find((a) => a.id === id) ?? null;
  }
  async upsertAccount(account: Account): Promise<Account> {
    const i = this.db.accounts.findIndex((a) => a.id === account.id);
    if (i >= 0) this.db.accounts[i] = account;
    else this.db.accounts.push(account);
    this.persist();
    return account;
  }
  async deleteAccount(id: string): Promise<void> {
    this.db.accounts = this.db.accounts.filter((a) => a.id !== id);
    this.db.tokens = this.db.tokens.filter((t) => t.accountId !== id);
    this.persist();
  }

  // ── tokens ────────────────────────────────────────────────────────────────
  async getToken(accountId: string): Promise<OAuthToken | null> {
    return this.db.tokens.find((t) => t.accountId === accountId) ?? null;
  }
  async putToken(token: OAuthToken): Promise<void> {
    const i = this.db.tokens.findIndex((t) => t.accountId === token.accountId);
    if (i >= 0) this.db.tokens[i] = token;
    else this.db.tokens.push(token);
    this.persist();
  }
  async deleteToken(accountId: string): Promise<void> {
    this.db.tokens = this.db.tokens.filter((t) => t.accountId !== accountId);
    this.persist();
  }
  async listTokens(): Promise<OAuthToken[]> {
    return [...this.db.tokens];
  }

  // ── posts ─────────────────────────────────────────────────────────────────
  async createPost(post: Post): Promise<Post> {
    this.db.posts.push(post);
    this.persist();
    return post;
  }
  async getPost(id: string): Promise<Post | null> {
    return this.db.posts.find((p) => p.id === id) ?? null;
  }
  async updatePost(id: string, patch: Partial<Post>): Promise<Post> {
    const i = this.db.posts.findIndex((p) => p.id === id);
    if (i < 0) throw new Error(`Post ${id} not found`);
    const updated = { ...this.db.posts[i]!, ...patch, updatedAt: Date.now() };
    this.db.posts[i] = updated;
    this.persist();
    return updated;
  }
  async listPosts(clientId: string, status?: PostStatus): Promise<Post[]> {
    return this.db.posts.filter((p) => p.clientId === clientId && (!status || p.status === status));
  }
  async listDuePosts(now: number): Promise<Post[]> {
    return this.db.posts.filter(
      (p) => p.status === 'scheduled' && p.scheduledAt != null && p.scheduledAt <= now,
    );
  }
  async findPostByIdempotencyKey(key: string): Promise<Post | null> {
    return this.db.posts.find((p) => p.idempotencyKey === key) ?? null;
  }

  // ── targets ───────────────────────────────────────────────────────────────
  async createTarget(target: PostTarget): Promise<PostTarget> {
    this.db.targets.push(target);
    this.persist();
    return target;
  }
  async updateTarget(id: string, patch: Partial<PostTarget>): Promise<PostTarget> {
    const i = this.db.targets.findIndex((t) => t.id === id);
    if (i < 0) throw new Error(`Target ${id} not found`);
    const updated = { ...this.db.targets[i]!, ...patch, updatedAt: Date.now() };
    this.db.targets[i] = updated;
    this.persist();
    return updated;
  }
  async listTargets(postId: string): Promise<PostTarget[]> {
    return this.db.targets.filter((t) => t.postId === postId);
  }

  // ── media ─────────────────────────────────────────────────────────────────
  async addMedia(media: MediaAsset): Promise<MediaAsset> {
    this.db.media.push(media);
    this.persist();
    return media;
  }
  async listMedia(postId: string): Promise<MediaAsset[]> {
    return this.db.media.filter((m) => m.postId === postId);
  }

  // ── metrics ───────────────────────────────────────────────────────────────
  async addMetric(metric: Metric): Promise<Metric> {
    this.db.metrics.push(metric);
    this.persist();
    return metric;
  }
  async listMetrics(postTargetId: string): Promise<Metric[]> {
    return this.db.metrics.filter((m) => m.postTargetId === postTargetId);
  }

  // ── lifecycle ─────────────────────────────────────────────────────────────
  async reset(seed?: SeedData): Promise<void> {
    this.db = emptyDb();
    if (seed) {
      this.db.agencies.push(seed.agency);
      this.db.users.push(...seed.users);
      this.db.clients.push(...seed.clients);
      this.db.accounts.push(...seed.accounts);
      this.db.tokens.push(...(seed.tokens ?? []));
      this.db.posts.push(...(seed.posts ?? []));
      this.db.targets.push(...(seed.targets ?? []));
      this.db.media.push(...(seed.media ?? []));
    }
    this.persist();
  }
}

/** In-memory store with no disk persistence — used by unit tests. */
export class MemoryStore extends JsonStore {
  constructor() {
    super(''); // empty path → load()/persist() become no-ops
  }
}

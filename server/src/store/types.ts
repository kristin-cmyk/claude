/**
 * Persistence interface. The engine talks to this, never to a concrete DB, so
 * the dev/file-backed store and a production Postgres/Prisma store are
 * interchangeable. Method names map 1:1 to the §8 tables.
 *
 * All methods are async to match a real database, even though the dev
 * implementation resolves synchronously.
 */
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

export interface Store {
  // agencies / users / clients
  getAgency(id: string): Promise<Agency | null>;
  listClients(agencyId: string): Promise<Client[]>;
  getClient(id: string): Promise<Client | null>;
  getUser(id: string): Promise<User | null>;

  // accounts
  listAccounts(clientId: string): Promise<Account[]>;
  getAccount(clientId: string, platform: Platform): Promise<Account | null>;
  getAccountById(id: string): Promise<Account | null>;
  upsertAccount(account: Account): Promise<Account>;
  deleteAccount(id: string): Promise<void>;

  // oauth tokens (encrypted)
  getToken(accountId: string): Promise<OAuthToken | null>;
  putToken(token: OAuthToken): Promise<void>;
  deleteToken(accountId: string): Promise<void>;
  listTokens(): Promise<OAuthToken[]>;

  // posts
  createPost(post: Post): Promise<Post>;
  getPost(id: string): Promise<Post | null>;
  updatePost(id: string, patch: Partial<Post>): Promise<Post>;
  listPosts(clientId: string, status?: PostStatus): Promise<Post[]>;
  /** Scheduled posts whose time has arrived (scheduledAt <= now). */
  listDuePosts(now: number): Promise<Post[]>;
  findPostByIdempotencyKey(key: string): Promise<Post | null>;

  // post targets (fan-out)
  createTarget(target: PostTarget): Promise<PostTarget>;
  updateTarget(id: string, patch: Partial<PostTarget>): Promise<PostTarget>;
  listTargets(postId: string): Promise<PostTarget[]>;

  // media
  addMedia(media: MediaAsset): Promise<MediaAsset>;
  listMedia(postId: string): Promise<MediaAsset[]>;

  // metrics
  addMetric(metric: Metric): Promise<Metric>;
  listMetrics(postTargetId: string): Promise<Metric[]>;

  // lifecycle (seed/tests)
  reset(seed?: SeedData): Promise<void>;
}

export interface SeedData {
  agency: Agency;
  users: User[];
  clients: Client[];
  accounts: Account[];
  tokens?: OAuthToken[];
  posts?: Post[];
  targets?: PostTarget[];
  media?: MediaAsset[];
}

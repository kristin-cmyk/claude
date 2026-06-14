// Typed client for the CoreCast API (server/, README §6). Thin fetch wrapper;
// all network shapes live here so screens stay declarative.
import type { Platform } from '../lib/platforms';

const BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? 'http://localhost:4000';

export interface AccountView {
  platform: Platform;
  handle: string;
  followerCount: number | null;
  connected: boolean;
  status: 'connected' | 'disconnected' | 'expired';
}

export interface Client {
  id: string;
  agencyId: string;
  name: string;
  type: string;
  plan: string;
  color: string;
  initials: string;
}

export type ClientWithAccounts = Client & { accounts: AccountView[] };

export type PostStatus = 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed';

export interface Post {
  id: string;
  clientId: string;
  authorId: string;
  body: string;
  title: string | null;
  status: PostStatus;
  scheduledAt: number | null;
  timezone: string | null;
  createdAt: number;
  updatedAt: number;
}

/** A post as returned by the list endpoint — enriched with fan-out platforms. */
export type PostListItem = Post & { platforms: Platform[]; media: MediaAsset[] };

export interface PostTarget {
  id: string;
  postId: string;
  platform: Platform;
  accountId: string;
  status: 'pending' | 'publishing' | 'published' | 'failed' | 'skipped';
  platformPostId: string | null;
  error: string | null;
}

export interface MediaAsset {
  id: string;
  postId: string;
  url: string;
  type: 'image' | 'video';
  width: number | null;
  height: number | null;
}

export interface PlatformResult {
  platform: Platform;
  ok: boolean;
  platformPostId?: string;
  url?: string;
  error?: string;
  errorCode?: string;
}

export interface CreatePostResponse {
  postId: string;
  status: PostStatus;
  results: PlatformResult[];
}

export interface CreatePostInput {
  text: string;
  title?: string | null;
  platforms: Platform[];
  media?: { url: string; type: 'image' | 'video' }[];
  mode: 'now' | 'schedule';
  date?: string;
  time?: string;
  timezone?: string;
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new ApiError((data && (data.error as string)) || `${res.status} ${res.statusText}`, res.status, data);
  }
  return data as T;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: unknown,
  ) {
    super(message);
  }
}

export const api = {
  base: BASE,

  health: () => req<{ ok: boolean; publishBackend: string; vaultConfigured: boolean }>('/health'),

  listClients: () => req<{ clients: ClientWithAccounts[] }>('/clients').then((r) => r.clients),

  getClient: (id: string) => req<{ client: Client; accounts: AccountView[] }>(`/clients/${id}`),

  startConnect: (clientId: string, platform: Platform) =>
    req<{ url: string }>(`/clients/${clientId}/accounts/${platform}/connect`, { method: 'POST' }),

  disconnect: (clientId: string, platform: Platform) =>
    req<{ ok: boolean }>(`/clients/${clientId}/accounts/${platform}`, { method: 'DELETE' }),

  refreshTokens: (clientId: string) =>
    req<{ results: { accountId: string; ok: boolean }[] }>(`/clients/${clientId}/accounts/refresh`, {
      method: 'POST',
    }),

  listPosts: (clientId: string, status?: PostStatus) =>
    req<{ posts: PostListItem[] }>(`/clients/${clientId}/posts${status ? `?status=${status}` : ''}`).then((r) => r.posts),

  getPost: (postId: string) => req<{ post: Post; targets: PostTarget[]; media: MediaAsset[] }>(`/posts/${postId}`),

  createPost: (clientId: string, input: CreatePostInput) =>
    req<CreatePostResponse>(`/clients/${clientId}/posts`, { method: 'POST', body: JSON.stringify(input) }),
};

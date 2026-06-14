// React Query hooks — the data-fetching layer the handoff §7 calls for. The
// server is the source of truth; screens read these instead of mock arrays.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type CreatePostInput, type PostStatus } from './client';
import type { Platform } from '../lib/platforms';

export function useClients() {
  return useQuery({ queryKey: ['clients'], queryFn: api.listClients });
}

export function useClient(id: string | undefined) {
  return useQuery({
    queryKey: ['client', id],
    queryFn: () => api.getClient(id!),
    enabled: !!id,
  });
}

export function usePosts(clientId: string | undefined, status?: PostStatus) {
  return useQuery({
    queryKey: ['posts', clientId, status ?? 'all'],
    queryFn: () => api.listPosts(clientId!, status),
    enabled: !!clientId,
  });
}

export function useConnect(clientId: string) {
  return useMutation({
    mutationFn: (platform: Platform) => api.startConnect(clientId, platform),
    onSuccess: ({ url }) => {
      // Hand off to the platform's OAuth consent screen.
      window.location.href = url;
    },
  });
}

export function useDisconnect(clientId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (platform: Platform) => api.disconnect(clientId, platform),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['client', clientId] });
      qc.invalidateQueries({ queryKey: ['clients'] });
    },
  });
}

export function useRefreshTokens(clientId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.refreshTokens(clientId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['client', clientId] }),
  });
}

export function useCreatePost(clientId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePostInput) => api.createPost(clientId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['posts', clientId] }),
  });
}

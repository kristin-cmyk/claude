/**
 * Small fetch helpers shared by the direct adapters. Centralizes error
 * classification so every adapter maps HTTP failures onto {@link PublishError}
 * the same way (429 → retryable rate_limited, 401/403 → invalid_token, 5xx →
 * retryable platform_error).
 */
import { PublishError } from './types';

export async function postJson<T = unknown>(
  url: string,
  body: unknown,
  headers: Record<string, string> = {},
): Promise<T> {
  return request<T>(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
}

export async function postForm<T = unknown>(
  url: string,
  form: Record<string, string>,
  headers: Record<string, string> = {},
): Promise<T> {
  return request<T>(url, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', ...headers },
    body: new URLSearchParams(form).toString(),
  });
}

export async function getJson<T = unknown>(
  url: string,
  headers: Record<string, string> = {},
): Promise<T> {
  return request<T>(url, { method: 'GET', headers });
}

async function request<T>(url: string, init: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (e) {
    throw new PublishError(`Network error calling ${url}: ${String(e)}`, 'platform_error', true);
  }
  const text = await res.text();
  const data = text ? safeParse(text) : null;
  if (!res.ok) {
    throw classify(res.status, url, data ?? text);
  }
  return data as T;
}

function safeParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function classify(status: number, url: string, payload: unknown): PublishError {
  const detail = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const msg = `${status} from ${url}: ${detail.slice(0, 500)}`;
  if (status === 429) return new PublishError(msg, 'rate_limited', true);
  if (status === 401 || status === 403) return new PublishError(msg, 'invalid_token');
  if (status >= 500) return new PublishError(msg, 'platform_error', true);
  return new PublishError(msg, 'platform_error');
}

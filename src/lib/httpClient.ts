import type { ZodType } from 'zod';
import { MockHttpError, resolveMockEndpoint } from '@/mocks/mockAdapter';

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export interface HttpClientConfig {
  baseUrl: string;
  enableMocks: boolean;
}

export function getHttpClientConfig(): HttpClientConfig {
  const baseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ||
    '/api/v1';
  const rawMocks = import.meta.env.VITE_ENABLE_MOCKS as string | undefined;
  const enableMocks = rawMocks === undefined ? true : rawMocks !== 'false';

  return { baseUrl, enableMocks };
}

export interface RequestOptions<T> {
  path: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  schema: ZodType<T>;
  signal?: AbortSignal;
}

function buildQueryString(
  query?: Record<string, string | number | boolean | undefined>,
): string {
  if (!query) return '';
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') {
      params.set(key, String(value));
    }
  }
  const serialized = params.toString();
  return serialized ? `?${serialized}` : '';
}

export async function apiRequest<T>(options: RequestOptions<T>): Promise<T> {
  const { baseUrl, enableMocks } = getHttpClientConfig();
  const method = options.method ?? 'GET';
  const normalizedPath = options.path.startsWith('/') ? options.path : `/${options.path}`;
  const queryString = buildQueryString(options.query);

  if (enableMocks) {
    let rawMockData: unknown;
    try {
      rawMockData = await resolveMockEndpoint({
        method,
        path: normalizedPath,
        query: options.query,
        body: options.body,
        signal: options.signal,
      });
    } catch (error) {
      if (error instanceof MockHttpError) {
        throw new ApiError(error.message, error.status, error.code);
      }
      throw error;
    }
    const parsed = options.schema.safeParse(rawMockData);
    if (!parsed.success) {
      throw new ApiError(
        'Les données de démonstration ne respectent pas le contrat attendu.',
        500,
        'MOCK_SCHEMA_MISMATCH',
      );
    }
    return parsed.data;
  }

  const response = await fetch(`${baseUrl}${normalizedPath}${queryString}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  if (!response.ok) {
    throw new ApiError(
      `La requête API a échoué (${response.status}).`,
      response.status,
      'HTTP_ERROR',
    );
  }

  const json: unknown = await response.json();
  const parsed = options.schema.safeParse(json);
  if (!parsed.success) {
    throw new ApiError(
      'Réponse serveur invalide par rapport au schéma attendu.',
      502,
      'INVALID_RESPONSE_SCHEMA',
    );
  }

  return parsed.data;
}


export type ApiErrorKind = 'configuration' | 'network' | 'http' | 'response';

export class ApiError extends Error {
  constructor(
    public readonly kind: ApiErrorKind,
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function apiUrl(path: string): string {
  const base = import.meta.env.VITE_API_BASE_URL;
  if (!base) {
    throw new ApiError('configuration', 'VITE_API_BASE_URL is not configured.');
  }

  let url: URL;
  try {
    url = new URL(base);
  } catch {
    throw new ApiError('configuration', 'VITE_API_BASE_URL must be an absolute HTTP or HTTPS URL.');
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new ApiError('configuration', 'VITE_API_BASE_URL must be an absolute HTTP or HTTPS URL without credentials, query, or fragment.');
  }
  url.pathname = `${url.pathname.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
  return url.toString();
}

function problemMessage(value: unknown, status: number): string {
  if (typeof value === 'object' && value !== null) {
    if ('detail' in value && typeof value.detail === 'string') return value.detail;
    if ('title' in value && typeof value.title === 'string') return value.title;
  }
  return `Request failed with status ${status}.`;
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = apiUrl(path);
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (error) {
    if (init?.signal?.aborted) throw error;
    throw new ApiError('network', 'Unable to reach the API.');
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    if (init?.signal?.aborted) throw error;
    if (!response.ok) {
      throw new ApiError('http', `Request failed with status ${response.status}; the error response was not valid JSON.`, response.status);
    }
    throw new ApiError('response', 'The API returned invalid JSON.', response.status);
  }

  if (!response.ok) {
    throw new ApiError('http', problemMessage(body, response.status), response.status);
  }

  return body as T;
}

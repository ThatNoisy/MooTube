export type GoogleApiErrorCode =
  | 'unauthorized'
  | 'quota'
  | 'api_disabled'
  | 'forbidden'
  | 'not_found'
  | 'no_channel'
  | 'network'
  | 'bad_key'
  | 'permission'
  | 'comments_disabled'
  | 'unknown';

export class GoogleApiError extends Error {
  readonly code: GoogleApiErrorCode;

  constructor(code: GoogleApiErrorCode, message: string) {
    super(message);
    this.name = 'GoogleApiError';
    this.code = code;
  }
}

export interface GoogleProfile {
  id: string;
  title: string;
  avatar: string;
  likesPlaylistId?: string;
  uploadsPlaylistId?: string;
}

export interface YouTubeRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  params?: Record<string, string>;
  token?: string;
  apiKey?: string;
  body?: unknown;
  signal?: AbortSignal;
}

interface Thumbnails {
  default?: { url?: string };
  medium?: { url?: string };
  high?: { url?: string };
}

interface YouTubeErrorBody {
  error?: {
    message?: string;
    errors?: Array<{ reason?: string }>;
    details?: Array<{ reason?: string }>;
  };
}

const API_BASE = 'https://www.googleapis.com/youtube/v3';

export function pickThumb(thumbnails?: Thumbnails): string {
  return thumbnails?.medium?.url || thumbnails?.high?.url || thumbnails?.default?.url || '';
}

/**
 * Calls one YouTube Data API v3 endpoint with either an OAuth token (for private data
 * and actions) or an API key (for public data such as comments and like counts).
 */
export async function youtubeRequest<T>(
  path: string,
  options: YouTubeRequestOptions = {},
): Promise<T> {
  const url = new URL(`${API_BASE}/${path}`);
  if (options.apiKey) url.searchParams.set('key', options.apiKey);
  Object.entries(options.params ?? {}).forEach(([key, value]) => {
    if (value !== '') url.searchParams.set(key, value);
  });

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(url.toString(), {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new GoogleApiError(
      'network',
      'Could not reach YouTube. Check your internet connection and try again.',
    );
  }

  if (response.ok) {
    if (response.status === 204) return undefined as T;
    const text = await response.text();
    if (!text) return undefined as T;
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new GoogleApiError('unknown', 'YouTube returned an unreadable response.');
    }
  }

  const data = (await response.json().catch(() => null)) as YouTubeErrorBody | null;
  const reasons = [
    ...(data?.error?.errors ?? []).map((item) => item.reason ?? ''),
    ...(data?.error?.details ?? []).map((item) => item.reason ?? ''),
  ].filter(Boolean);
  const reason = reasons[0] ?? '';
  const message = data?.error?.message ?? '';

  if (response.status === 401 || reason === 'authError') {
    throw new GoogleApiError('unauthorized', 'Your Google session ended. Sign in again to continue.');
  }
  if (
    response.status === 429 ||
    ['quotaExceeded', 'dailyLimitExceeded', 'rateLimitExceeded'].some((item) => reasons.includes(item))
  ) {
    throw new GoogleApiError(
      'quota',
      "YouTube's daily API limit is used up for this app. Try again after midnight Pacific time, or use another API key or Client ID.",
    );
  }
  if (
    reasons.includes('accessNotConfigured') ||
    reasons.includes('SERVICE_DISABLED') ||
    /has not been used in project|is disabled|accessNotConfigured/i.test(message)
  ) {
    throw new GoogleApiError(
      'api_disabled',
      'The YouTube Data API v3 is not enabled for this Google Cloud project yet. Enable it, wait a minute, then try again.',
    );
  }
  if (reasons.includes('commentsDisabled')) {
    throw new GoogleApiError('comments_disabled', 'Comments are turned off for this video on YouTube.');
  }
  if (
    reasons.some((item) =>
      [
        'keyInvalid',
        'ipRefererBlocked',
        'API_KEY_INVALID',
        'API_KEY_HTTP_REFERRER_BLOCKED',
        'API_KEY_SERVICE_BLOCKED',
        'API_KEY_SYSTEM_BLOCKED',
      ].includes(item),
    ) ||
    /API key not valid|API key.*not authorized|API_KEY_INVALID/i.test(message)
  ) {
    throw new GoogleApiError(
      'bad_key',
      'YouTube rejected the API key. Check the key in Google setup and restrict it to YouTube Data API v3 for this site.',
    );
  }
  if (reasons.includes('insufficientPermissions') || reasons.includes('youtubeSignupRequired')) {
    throw new GoogleApiError(
      'permission',
      'YouTube did not allow this with the current permission. Add a YouTube API key, or turn on YouTube likes and comments.',
    );
  }
  if (
    response.status === 403 &&
    reasons.includes('forbidden') &&
    /Permission denied on the service/i.test(message)
  ) {
    throw new GoogleApiError(
      'permission',
      'YouTube denied this request. Check the YouTube API key in Google setup, or turn on YouTube likes and comments.',
    );
  }
  if (response.status === 403) {
    throw new GoogleApiError(
      'forbidden',
      message || 'YouTube did not allow this request for this account or playlist.',
    );
  }
  if (response.status === 404) {
    throw new GoogleApiError('not_found', message || 'YouTube could not find that video or playlist.');
  }

  throw new GoogleApiError('unknown', message || `YouTube returned an error (${response.status}).`);
}

export async function youtubeGet<T>(
  path: string,
  params: Record<string, string>,
  token: string,
): Promise<T> {
  return youtubeRequest<T>(path, { params, token });
}

interface ChannelListResponse {
  items?: Array<{
    id: string;
    snippet?: { title?: string; thumbnails?: Thumbnails };
    contentDetails?: { relatedPlaylists?: { likes?: string; uploads?: string } };
  }>;
}

export async function getMyProfile(token: string): Promise<GoogleProfile> {
  const data = await youtubeGet<ChannelListResponse>(
    'channels',
    { part: 'snippet,contentDetails', mine: 'true', maxResults: '1' },
    token,
  );
  const item = data.items?.[0];
  if (!item) {
    throw new GoogleApiError(
      'no_channel',
      'This Google account does not have a YouTube channel yet. Create one on YouTube, then sign in again.',
    );
  }
  return {
    id: item.id,
    title: item.snippet?.title || 'Your channel',
    avatar: pickThumb(item.snippet?.thumbnails),
    likesPlaylistId: item.contentDetails?.relatedPlaylists?.likes || undefined,
    uploadsPlaylistId: item.contentDetails?.relatedPlaylists?.uploads || undefined,
  };
}

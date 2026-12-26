import { GoogleApiError, youtubeRequest } from './googleApi';

/** Read public data with an API key, or act with a signed-in OAuth token. */
export type YouTubeReadAuth = { apiKey: string } | { token: string };

export type YouTubeRating = 'like' | 'dislike' | 'none';

export interface YouTubeVideoDetails {
  id: string;
  title: string;
  channelTitle: string;
  channelId: string;
  publishedAt: string;
  liveBroadcastContent: 'live' | 'upcoming' | 'none';
  viewCount?: number;
  likeCount?: number;
  commentCount?: number;
  concurrentViewers?: number;
}

export interface YouTubeComment {
  id: string;
  author: string;
  authorAvatar: string;
  authorChannelId?: string;
  text: string;
  likeCount: number;
  publishedAt: string;
  replies: YouTubeComment[];
}

export interface YouTubeCommentPage {
  comments: YouTubeComment[];
  nextPageToken?: string;
  totalResults?: number;
}

export interface YouTubeLiveCandidate {
  videoId: string;
  title: string;
  channelTitle: string;
  channelId: string;
  publishedAt: string;
}

interface VideoListResponse {
  items?: Array<{
    id: string;
    snippet?: {
      title?: string;
      channelId?: string;
      channelTitle?: string;
      publishedAt?: string;
      liveBroadcastContent?: string;
    };
    statistics?: {
      viewCount?: string;
      likeCount?: string;
      commentCount?: string;
    };
    liveStreamingDetails?: {
      actualStartTime?: string;
      scheduledStartTime?: string;
      concurrentViewers?: string;
    };
  }>;
}

interface CommentResource {
  id?: string;
  snippet?: {
    authorDisplayName?: string;
    authorProfileImageUrl?: string;
    authorChannelId?: { value?: string };
    textDisplay?: string;
    textOriginal?: string;
    likeCount?: number;
    publishedAt?: string;
    parentId?: string;
  };
}

interface CommentThreadResource {
  id?: string;
  snippet?: {
    videoId?: string;
    topLevelComment?: CommentResource;
    totalReplyCount?: number;
  };
  replies?: { comments?: CommentResource[] };
}

interface CommentThreadListResponse {
  items?: CommentThreadResource[];
  nextPageToken?: string;
  pageInfo?: { totalResults?: number };
}

interface SearchListResponse {
  items?: Array<{
    id?: { videoId?: string };
    snippet?: {
      title?: string;
      channelTitle?: string;
      channelId?: string;
      publishedAt?: string;
      liveBroadcastContent?: string;
    };
  }>;
}

interface ChannelIdListResponse {
  items?: Array<{ id?: string }>;
}

function authFields(auth: YouTubeReadAuth): { token?: string; apiKey?: string } {
  return 'token' in auth ? { token: auth.token } : { apiKey: auth.apiKey };
}

function toCount(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

function normalizeAvatar(url?: string): string {
  if (!url) return '';
  if (url.startsWith('//')) return `https:${url}`;
  return url;
}

function normalizeComment(comment: CommentResource): YouTubeComment {
  const snippet = comment.snippet ?? {};
  return {
    id: comment.id ?? '',
    author: snippet.authorDisplayName || 'YouTube viewer',
    authorAvatar: normalizeAvatar(snippet.authorProfileImageUrl),
    authorChannelId: snippet.authorChannelId?.value || undefined,
    text: snippet.textOriginal ?? snippet.textDisplay ?? '',
    likeCount: Math.max(0, Number(snippet.likeCount ?? 0) || 0),
    publishedAt: snippet.publishedAt ?? '',
    replies: [],
  };
}

function normalizeThread(thread: CommentThreadResource): YouTubeComment | null {
  const top = thread.snippet?.topLevelComment;
  if (!top) return null;
  const comment = normalizeComment({ ...top, id: top.id ?? thread.id });
  comment.replies = (thread.replies?.comments ?? []).map((reply) => normalizeComment(reply));
  return comment;
}

/** Public video details: title, counts, and live viewer numbers. */
export async function fetchVideoDetails(
  videoId: string,
  auth: YouTubeReadAuth,
  signal?: AbortSignal,
): Promise<YouTubeVideoDetails | null> {
  const data = await youtubeRequest<VideoListResponse>('videos', {
    ...authFields(auth),
    params: {
      part: 'snippet,statistics,liveStreamingDetails',
      id: videoId,
      maxResults: '1',
    },
    signal,
  });
  const item = data.items?.[0];
  if (!item) return null;
  const liveState = item.snippet?.liveBroadcastContent;
  return {
    id: item.id,
    title: item.snippet?.title || 'YouTube video',
    channelTitle: item.snippet?.channelTitle || 'YouTube',
    channelId: item.snippet?.channelId || '',
    publishedAt: item.snippet?.publishedAt || '',
    liveBroadcastContent: liveState === 'live' || liveState === 'upcoming' ? liveState : 'none',
    viewCount: toCount(item.statistics?.viewCount),
    likeCount: toCount(item.statistics?.likeCount),
    commentCount: toCount(item.statistics?.commentCount),
    concurrentViewers: toCount(item.liveStreamingDetails?.concurrentViewers),
  };
}

/** Reads public comment threads and a few replies for a video. */
export async function fetchComments(
  videoId: string,
  auth: YouTubeReadAuth,
  options: { order?: 'relevance' | 'time'; pageToken?: string; signal?: AbortSignal } = {},
): Promise<YouTubeCommentPage> {
  const data = await youtubeRequest<CommentThreadListResponse>('commentThreads', {
    ...authFields(auth),
    params: {
      part: 'snippet,replies',
      videoId,
      maxResults: '20',
      order: options.order ?? 'relevance',
      textFormat: 'plainText',
      ...(options.pageToken ? { pageToken: options.pageToken } : {}),
    },
    signal: options.signal,
  });
  const comments = (data.items ?? [])
    .map((thread) => normalizeThread(thread))
    .filter((comment): comment is YouTubeComment => comment !== null);
  return {
    comments,
    nextPageToken: data.nextPageToken,
    totalResults: toCount(data.pageInfo?.totalResults),
  };
}

/** Posts a top-level comment, or a reply when parentId is given. Needs write access. */
export async function postComment(
  input: { videoId: string; text: string; parentId?: string },
  token: string,
): Promise<YouTubeComment> {
  const text = input.text.trim();
  if (!text) throw new Error('Write a comment first.');
  if (text.length > 10_000) throw new Error('Comments can have at most 10,000 characters.');

  if (input.parentId) {
    const data = await youtubeRequest<CommentResource>('comments', {
      method: 'POST',
      token,
      params: { part: 'snippet' },
      body: { snippet: { parentId: input.parentId, textOriginal: text } },
    });
    const reply = normalizeComment(data);
    if (!reply.id) {
      throw new Error('YouTube posted the reply, but did not send it back. Reload comments to see it.');
    }
    return reply;
  }

  const data = await youtubeRequest<CommentThreadResource>('commentThreads', {
    method: 'POST',
    token,
    params: { part: 'snippet' },
    body: {
      snippet: {
        videoId: input.videoId,
        topLevelComment: { snippet: { textOriginal: text } },
      },
    },
  });
  const thread = normalizeThread(data);
  if (!thread || !thread.id) {
    throw new Error('YouTube posted the comment, but did not send it back. Reload comments to see it.');
  }
  return thread;
}

/** Records your like or removes it. YouTube stores it and updates your Likes playlist. */
export async function rateVideo(videoId: string, rating: YouTubeRating, token: string): Promise<void> {
  await youtubeRequest<void>('videos/rate', {
    method: 'POST',
    token,
    params: { id: videoId, rating },
  });
}

/* ---------- Live streams ---------- */

const LIVE_CACHE_KEY = 'mootube.liveCache.v1';
const LIVE_CACHE_TTL = 8 * 60 * 1000;
const LIVE_EMPTY_TTL = 90 * 1000;

interface LiveCacheEntry {
  at: number;
  candidates: YouTubeLiveCandidate[];
}

const liveMemoryCache = new Map<string, LiveCacheEntry>();
const liveRequests = new Map<string, Promise<YouTubeLiveCandidate[]>>();

function readLiveCache(): Record<string, LiveCacheEntry> {
  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(LIVE_CACHE_KEY) ?? '{}');
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, LiveCacheEntry>) : {};
  } catch {
    return {};
  }
}

function writeLiveCache(channelId: string, entry: LiveCacheEntry) {
  liveMemoryCache.set(channelId, entry);
  try {
    const all = readLiveCache();
    all[channelId] = entry;
    window.sessionStorage.setItem(LIVE_CACHE_KEY, JSON.stringify(all));
  } catch {
    /* The memory cache still works for this visit. */
  }
}

function getCachedLives(channelId: string): YouTubeLiveCandidate[] | null {
  const entry = liveMemoryCache.get(channelId) ?? readLiveCache()[channelId];
  if (!entry || !Array.isArray(entry.candidates)) return null;
  const maxAge = entry.candidates.length > 0 ? LIVE_CACHE_TTL : LIVE_EMPTY_TTL;
  if (Date.now() - entry.at > maxAge) return null;
  return entry.candidates.filter(
    (candidate) =>
      candidate &&
      typeof candidate.videoId === 'string' &&
      /^[A-Za-z0-9_-]{11}$/.test(candidate.videoId),
  );
}

/**
 * Finds the broadcasts a channel is streaming right now. YouTube's player needs the
 * video ID of the current broadcast; old live IDs stop working when a channel rotates.
 * This uses search.list (100 quota units), so results are cached for a short time.
 */
export async function findChannelLives(
  channelId: string,
  auth: YouTubeReadAuth,
): Promise<YouTubeLiveCandidate[]> {
  if (!/^UC[A-Za-z0-9_-]{22}$/.test(channelId)) {
    throw new GoogleApiError('not_found', 'That does not look like a YouTube channel ID.');
  }
  const cached = getCachedLives(channelId);
  if (cached) return cached;

  const pending = liveRequests.get(channelId);
  if (pending) return pending;

  const request = (async () => {
    const data = await youtubeRequest<SearchListResponse>('search', {
      ...authFields(auth),
      params: {
        part: 'snippet',
        channelId,
        eventType: 'live',
        type: 'video',
        maxResults: '12',
        order: 'date',
      },
    });
    const candidates: YouTubeLiveCandidate[] = [];
    const seen = new Set<string>();
    for (const item of data.items ?? []) {
      const videoId = item.id?.videoId;
      if (!videoId || seen.has(videoId) || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) continue;
      if (item.snippet?.liveBroadcastContent && item.snippet.liveBroadcastContent !== 'live') continue;
      seen.add(videoId);
      candidates.push({
        videoId,
        title: item.snippet?.title || 'Live stream',
        channelTitle: item.snippet?.channelTitle || 'YouTube',
        channelId: item.snippet?.channelId || channelId,
        publishedAt: item.snippet?.publishedAt || '',
      });
    }
    writeLiveCache(channelId, { at: Date.now(), candidates });
    return candidates;
  })();

  liveRequests.set(channelId, request);
  try {
    return await request;
  } finally {
    liveRequests.delete(channelId);
  }
}

/** Picks the live broadcast that best matches a catalog entry. */
export function pickLiveCandidate(
  candidates: YouTubeLiveCandidate[],
  options: { matchTerms?: string[]; excludeIds?: string[]; currentId?: string } = {},
): YouTubeLiveCandidate | null {
  const exclude = new Set((options.excludeIds ?? []).filter((id) => id !== options.currentId));
  const pool = candidates.filter((candidate) => !exclude.has(candidate.videoId));
  if (pool.length === 0) return null;

  const terms = (options.matchTerms ?? []).map((term) => term.trim().toLowerCase()).filter(Boolean);
  for (const term of terms) {
    const match = pool.find((candidate) => candidate.title.toLowerCase().includes(term));
    if (match) return match;
  }
  return pool[0];
}

/** Turns a channel handle such as @LofiGirl into its UC… channel ID. */
export async function resolveChannelHandle(
  handle: string,
  auth: YouTubeReadAuth,
): Promise<string | null> {
  const clean = handle.replace(/^@/, '').trim();
  if (!clean) return null;
  const data = await youtubeRequest<ChannelIdListResponse>('channels', {
    ...authFields(auth),
    params: { part: 'id', forHandle: `@${clean}`, maxResults: '1' },
  });
  return data.items?.[0]?.id ?? null;
}

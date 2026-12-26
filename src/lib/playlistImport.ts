import type { PlaylistItem } from './library';
import { GoogleApiError, pickThumb, youtubeGet } from './googleApi';

export interface YouTubePlaylistSummary {
  id: string;
  title: string;
  description: string;
  itemCount: number;
  thumbnail: string;
  kind: 'playlist' | 'liked';
}

export interface PlaylistFetchResult {
  items: PlaylistItem[];
  skipped: number;
  truncated: boolean;
}

interface PlaylistListResponse {
  nextPageToken?: string;
  items?: Array<{
    id: string;
    snippet?: {
      title?: string;
      description?: string;
      thumbnails?: {
        default?: { url?: string };
        medium?: { url?: string };
        high?: { url?: string };
      };
    };
    contentDetails?: { itemCount?: number };
  }>;
}

interface PlaylistItemsResponse {
  nextPageToken?: string;
  items?: Array<{ contentDetails?: { videoId?: string } }>;
}

interface VideoListResponse {
  items?: Array<{
    id: string;
    snippet?: {
      title?: string;
      channelTitle?: string;
      liveBroadcastContent?: string;
    };
    contentDetails?: { duration?: string };
  }>;
}

const MAX_PLAYLIST_ITEMS = 500;

/** Reads the signed-in user's playlists plus a best-effort "Liked videos" entry. */
export async function listMyPlaylists(
  token: string,
  likedPlaylistId?: string,
): Promise<YouTubePlaylistSummary[]> {
  const summaries: YouTubePlaylistSummary[] = [];

  if (likedPlaylistId) {
    try {
      const likedData = await youtubeGet<PlaylistListResponse>(
        'playlists',
        { part: 'snippet,contentDetails', id: likedPlaylistId },
        token,
      );
      const liked = likedData.items?.[0];
      summaries.push({
        id: likedPlaylistId,
        title: liked?.snippet?.title || 'Liked videos',
        description: liked?.snippet?.description || 'Videos you liked on YouTube.',
        itemCount: liked?.contentDetails?.itemCount ?? 0,
        thumbnail: pickThumb(liked?.snippet?.thumbnails),
        kind: 'liked',
      });
    } catch (error) {
      if (
        error instanceof GoogleApiError &&
        ['unauthorized', 'quota', 'api_disabled', 'network'].includes(error.code)
      ) {
        throw error;
      }
      summaries.push({
        id: likedPlaylistId,
        title: 'Liked videos',
        description: 'Videos you liked on YouTube.',
        itemCount: 0,
        thumbnail: '',
        kind: 'liked',
      });
    }
  }

  let pageToken: string | undefined;
  let pages = 0;
  do {
    const data = await youtubeGet<PlaylistListResponse>(
      'playlists',
      {
        part: 'snippet,contentDetails',
        mine: 'true',
        maxResults: '50',
        ...(pageToken ? { pageToken } : {}),
      },
      token,
    );
    for (const item of data.items ?? []) {
      if (item.id === likedPlaylistId) continue;
      summaries.push({
        id: item.id,
        title: item.snippet?.title || 'Untitled playlist',
        description: item.snippet?.description || '',
        itemCount: item.contentDetails?.itemCount ?? 0,
        thumbnail: pickThumb(item.snippet?.thumbnails),
        kind: 'playlist',
      });
    }
    pageToken = data.nextPageToken;
    pages += 1;
  } while (pageToken && pages < 4);

  return summaries;
}

/** Fetches the playable videos in a playlist, capped at 500 unique items. */
export async function fetchPlaylistVideos(
  token: string,
  playlistId: string,
): Promise<PlaylistFetchResult> {
  const ids: string[] = [];
  const seen = new Set<string>();
  let pageToken: string | undefined;
  let pages = 0;
  let truncated = false;

  do {
    const data = await youtubeGet<PlaylistItemsResponse>(
      'playlistItems',
      {
        part: 'contentDetails',
        playlistId,
        maxResults: '50',
        ...(pageToken ? { pageToken } : {}),
      },
      token,
    );
    for (const item of data.items ?? []) {
      const id = item.contentDetails?.videoId;
      if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id) || seen.has(id)) continue;
      if (ids.length >= MAX_PLAYLIST_ITEMS) {
        truncated = true;
        break;
      }
      seen.add(id);
      ids.push(id);
    }
    if (truncated) break;
    pageToken = data.nextPageToken;
    pages += 1;
  } while (pageToken && pages < 12);

  const byId = new Map<string, NonNullable<VideoListResponse['items']>[number]>();
  for (let index = 0; index < ids.length; index += 50) {
    const batch = ids.slice(index, index + 50);
    const data = await youtubeGet<VideoListResponse>(
      'videos',
      { part: 'snippet,contentDetails', id: batch.join(','), maxResults: '50' },
      token,
    );
    for (const video of data.items ?? []) byId.set(video.id, video);
  }

  const items: PlaylistItem[] = [];
  let skipped = 0;
  for (const id of ids) {
    const video = byId.get(id);
    const title = video?.snippet?.title;
    if (!video || !title || title === 'Private video' || title === 'Deleted video') {
      skipped += 1;
      continue;
    }
    items.push({
      id,
      title,
      channel: video.snippet?.channelTitle || 'YouTube',
      live: video.snippet?.liveBroadcastContent === 'live' || undefined,
      duration: parseIsoDuration(video.contentDetails?.duration),
    });
  }

  return { items, skipped, truncated };
}

export function parseIsoDuration(value?: string): number | undefined {
  if (!value) return undefined;
  const match = /^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/.exec(
    value,
  );
  if (!match) return undefined;
  const total = Math.floor(
    Number(match[1] ?? 0) * 604800 +
      Number(match[2] ?? 0) * 86400 +
      Number(match[3] ?? 0) * 3600 +
      Number(match[4] ?? 0) * 60 +
      Number(match[5] ?? 0),
  );
  return total > 0 ? total : undefined;
}

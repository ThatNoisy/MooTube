import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Download,
  ExternalLink,
  Info,
  ListMusic,
  RefreshCw,
  X,
} from 'lucide-react';
import { useGoogle } from '../lib/google';
import { GoogleApiError, type GoogleProfile } from '../lib/googleApi';
import { useLibrary } from '../lib/library';
import {
  fetchPlaylistVideos,
  listMyPlaylists,
  type YouTubePlaylistSummary,
} from '../lib/playlistImport';
import { playlistHref } from '../lib/router';
import { notify } from '../lib/toast';

interface YouImportManagerProps {
  profile: GoogleProfile;
  token: string;
}

export function YouImportManager({ profile, token }: YouImportManagerProps) {
  const { expireSession, openSetup } = useGoogle();
  const { library, upsertPlaylist } = useLibrary();
  const [summaries, setSummaries] = useState<YouTubePlaylistSummary[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [importingId, setImportingId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const reportError = useCallback(
    (error: unknown, setMessage: (message: string | null) => void) => {
      if (error instanceof GoogleApiError) {
        if (error.code === 'unauthorized') {
          expireSession();
          return;
        }
        setMessage(error.message);
        return;
      }
      setMessage('Something went wrong while talking to YouTube. Try again.');
    },
    [expireSession],
  );

  const loadSummaries = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await listMyPlaylists(token, profile.likesPlaylistId);
      setSummaries(list);
    } catch (error) {
      reportError(error, setLoadError);
    } finally {
      setLoading(false);
    }
  }, [token, profile.likesPlaylistId, reportError]);

  useEffect(() => {
    void loadSummaries();
  }, [loadSummaries]);

  const handleImport = async (summary: YouTubePlaylistSummary) => {
    if (importingId) return;
    setImportingId(summary.id);
    setImportError(null);
    try {
      const result = await fetchPlaylistVideos(token, summary.id);
      if (result.items.length === 0) {
        setImportError(`“${summary.title}” has no playable videos to import.`);
        return;
      }
      const existing = library.playlists.find((item) => item.id === summary.id);
      const now = Date.now();
      const keptLast =
        existing?.lastPlayedId &&
        result.items.some((item) => item.id === existing.lastPlayedId)
          ? existing.lastPlayedId
          : undefined;
      upsertPlaylist({
        id: summary.id,
        title: summary.title,
        description: summary.description || `Imported from YouTube · ${profile.title}`,
        channel: profile.title,
        source: 'youtube',
        importedAt: existing?.importedAt ?? now,
        updatedAt: now,
        lastPlayedId: keptLast,
        lastPlayedAt: existing?.lastPlayedAt,
        items: result.items,
      });
      const notes = [
        `${result.items.length} ${result.items.length === 1 ? 'video' : 'videos'}`,
      ];
      if (result.skipped > 0) notes.push(`${result.skipped} unavailable skipped`);
      if (result.truncated) notes.push('capped at 500');
      notify(`Imported “${summary.title}”: ${notes.join(' · ')}`);
    } catch (error) {
      reportError(error, setImportError);
    } finally {
      setImportingId(null);
    }
  };

  return (
    <section className="you-import" aria-labelledby="you-import-title">
      <header className="home-row-head">
        <div>
          <p className="section-eyebrow">From your YouTube account</p>
          <h2 id="you-import-title">Import playlists</h2>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => void loadSummaries()}
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? 'spin' : ''} />
          Refresh list
        </button>
      </header>

      {loadError ? (
        <div className="inline-error" role="alert">
          <AlertCircle size={17} />
          <div>
            <strong>Could not load your playlists</strong>
            <span>{loadError}</span>
            <div className="inline-error-actions">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => void loadSummaries()}
              >
                Try again
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={openSetup}>
                <ExternalLink size={14} />
                Google setup
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {importError ? (
        <div className="inline-error" role="alert">
          <AlertCircle size={17} />
          <div>
            <strong>Import did not finish</strong>
            <span>{importError}</span>
          </div>
          <button
            type="button"
            className="inline-error-x"
            aria-label="Dismiss import error"
            onClick={() => setImportError(null)}
          >
            <X size={16} />
          </button>
        </div>
      ) : null}

      {loading && !summaries ? (
        <div className="import-loading">
          <RefreshCw size={17} className="spin" />
          Reading your playlists from YouTube…
        </div>
      ) : null}

      {!loading && !loadError && summaries && summaries.length === 0 ? (
        <div className="inline-empty">
          No user-created playlists found on this YouTube account. Create one on YouTube, then
          refresh.
        </div>
      ) : null}

      {summaries && summaries.length > 0 ? (
        <ul className="import-list">
          {summaries.map((summary) => {
            const imported = library.playlists.find((item) => item.id === summary.id);
            const busy = importingId === summary.id;
            return (
              <li key={summary.id} className="import-row">
                <div className="import-thumb">
                  {summary.thumbnail ? (
                    <img
                      src={summary.thumbnail}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <ListMusic size={22} />
                  )}
                </div>
                <div className="import-text">
                  <p className="import-title">
                    {summary.title}
                    {summary.kind === 'liked' ? <span className="import-tag">Liked</span> : null}
                  </p>
                  <p className="import-meta">
                    {summary.itemCount > 0
                      ? `${summary.itemCount} ${summary.itemCount === 1 ? 'video' : 'videos'}`
                      : summary.kind === 'liked'
                        ? 'Liked on YouTube'
                        : 'Playlist'}
                    {imported ? ` · ${imported.items.length} in your library` : ''}
                  </p>
                  {summary.description ? (
                    <p className="import-desc">{summary.description}</p>
                  ) : null}
                </div>
                <div className="import-actions">
                  {imported ? (
                    <>
                      <span className="import-status">
                        <Check size={14} />
                        Imported
                      </span>
                      <a
                        className="btn btn-ghost btn-sm"
                        href={`#${playlistHref(summary.id)}`}
                      >
                        Open
                      </a>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => void handleImport(summary)}
                        disabled={Boolean(importingId)}
                      >
                        <RefreshCw size={14} className={busy ? 'spin' : ''} />
                        {busy ? 'Importing…' : 'Re-import'}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-lime btn-sm"
                      onClick={() => void handleImport(summary)}
                      disabled={Boolean(importingId)}
                    >
                      {busy ? (
                        <RefreshCw size={14} className="spin" />
                      ) : (
                        <Download size={14} />
                      )}
                      {busy ? 'Importing…' : 'Import'}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      <p className="api-note">
        <Info size={15} />
        <span>
          YouTube shares playlists and liked videos with apps, but not Watch Later or watch history.
          Imports are saved to this browser. Each import uses YouTube API quota from the project
          that owns the Client ID.
        </span>
      </p>
    </section>
  );
}

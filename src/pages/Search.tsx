import { useMemo } from 'react';
import { ArrowUpRight, Compass, Search } from 'lucide-react';
import { searchCatalog } from '../data/catalog';
import { youtubeSearchUrl } from '../lib/youtube';
import { EmptyState } from '../components/EmptyState';
import { VideoCard } from '../components/VideoCard';

export function SearchPage({ query }: { query: string }) {
  const trimmed = query.trim();
  const results = useMemo(() => searchCatalog(trimmed), [trimmed]);

  return (
    <div className="page search-page">
      <header className="page-head">
        <p className="page-eyebrow">
          <Search size={15} />
          Search
        </p>
        <h1 className="page-title">
          {trimmed ? (
            <>
              Results for <em>“{trimmed}”</em>
            </>
          ) : (
            <>
              What are you in the <em>mood</em> for?
            </>
          )}
        </h1>
        <p className="page-sub">
          {trimmed
            ? results.length > 0
              ? `${results.length} ${results.length === 1 ? 'pick' : 'picks'} from the mootube meadow.`
              : "Nothing in our handpicked meadow matches that, yet. You can still search all of YouTube or paste a link."
            : 'Search the handpicked meadow, or paste any YouTube link in the bar above.'}
        </p>
      </header>

      <div className="search-actions-row">
        {trimmed ? (
          <a
            className="btn btn-ghost"
            href={youtubeSearchUrl(trimmed)}
            target="_blank"
            rel="noreferrer"
          >
            Search all of YouTube
            <ArrowUpRight size={16} />
          </a>
        ) : null}
        <a className="btn btn-ghost" href="#/discover">
          <Compass size={16} />
          Browse Discover
        </a>
      </div>

      {trimmed && results.length > 0 ? (
        <div className="video-grid">
          {results.map((video) => (
            <VideoCard key={video.id} video={video} showCollection />
          ))}
        </div>
      ) : null}

      {trimmed && results.length === 0 ? (
        <EmptyState
          title="No local matches"
          text={`We couldn't find “${trimmed}” in the meadow. Search all of YouTube for it, or paste a video link in the search bar and mootube will play it here.`}
          action={
            <a
              className="btn btn-lime"
              href={youtubeSearchUrl(trimmed)}
              target="_blank"
              rel="noreferrer"
            >
              Search YouTube
              <ArrowUpRight size={16} />
            </a>
          }
        />
      ) : null}

      {!trimmed ? (
        <EmptyState
          title="Start with a link or a mood"
          text="Paste any YouTube link in the search bar. Or explore the collections and see where the meadow takes you."
          action={
            <a className="btn btn-lime" href="#/discover">
              <Compass size={16} />
              Explore Discover
            </a>
          }
        />
      ) : null}
    </div>
  );
}

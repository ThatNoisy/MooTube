import { ListMusic } from 'lucide-react';
import type { PlaylistItem } from '../lib/library';
import { Thumb } from './Thumb';

interface PlaylistCoverProps {
  items: PlaylistItem[];
  title: string;
  hero?: boolean;
}

export function PlaylistCover({ items, title, hero = false }: PlaylistCoverProps) {
  const covers = items.slice(0, 4);
  const count = Math.min(4, covers.length);

  return (
    <div className={`playlist-cover${hero ? ' is-hero' : ''}`} data-playlist-cover={title}>
      {covers.length === 0 ? (
        <span className="playlist-cover-empty" aria-hidden="true">
          <ListMusic size={hero ? 44 : 30} />
        </span>
      ) : (
        <div className={`playlist-cover-grid cols-${count}`} aria-hidden="true">
          {covers.map((item) => (
            <span key={item.id} className="playlist-cover-cell">
              <Thumb videoId={item.id} high={false} loading="lazy" />
            </span>
          ))}
        </div>
      )}
      <span className="playlist-cover-shade" aria-hidden="true" />
      <span className="playlist-cover-count">
        <ListMusic size={13} />
        {items.length} {items.length === 1 ? 'video' : 'videos'}
      </span>
    </div>
  );
}

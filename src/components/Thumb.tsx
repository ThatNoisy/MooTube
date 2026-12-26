import { useEffect, useState } from 'react';
import { thumbUrl } from '../lib/youtube';

interface ThumbProps {
  videoId: string;
  className?: string;
  alt?: string;
  high?: boolean;
  loading?: 'lazy' | 'eager';
}

/** Loads the sharpest YouTube thumbnail available and falls back gracefully. */
export function Thumb({ videoId, className = '', alt = '', high = true, loading = 'lazy' }: ThumbProps) {
  const sources = high ? [thumbUrl(videoId, true), thumbUrl(videoId, false)] : [thumbUrl(videoId, false)];
  const [sourceIndex, setSourceIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setSourceIndex(0);
    setFailed(false);
  }, [videoId, high]);

  if (failed) {
    return <span className={`${className} thumb-fallback`} aria-hidden="true" />;
  }

  return (
    <img
      className={className}
      src={sources[Math.min(sourceIndex, sources.length - 1)]}
      alt={alt}
      loading={loading}
      decoding="async"
      draggable={false}
      onError={() => {
        if (sourceIndex < sources.length - 1) setSourceIndex(sourceIndex + 1);
        else setFailed(true);
      }}
    />
  );
}

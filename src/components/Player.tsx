import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  Check,
  CircleAlert,
  ExternalLink,
  Focus,
  ListVideo,
  Maximize,
  Minimize,
  Pause,
  Play,
  RefreshCw,
  Repeat2,
  RectangleHorizontal,
  RotateCcw,
  Volume1,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { useCustomization } from '../lib/customization';
import { notify } from '../lib/toast';
import { formatTime, loadYouTubeAPI, youtubeWatchUrl } from '../lib/youtube';

export type PlayerStatus = 'loading' | 'unstarted' | 'playing' | 'paused' | 'buffering' | 'ended' | 'error';

interface PlayerProps {
  videoId: string;
  title: string;
  startAt?: number;
  autoplay: boolean;
  isLiveStream?: boolean;
  theater: boolean;
  focus: boolean;
  onToggleTheater: () => void;
  onToggleFocus: () => void;
  onReadyMeta: (meta: { title: string; author: string }) => void;
  onProgress: (time: number, duration: number) => void;
  onPause: () => void;
  onEnded: () => void;
  onNext: () => void;
  onError?: (code: number) => void;
  onRefreshLive?: () => void;
  liveRefreshBusy?: boolean;
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

function SkipButton({ direction, seconds }: { direction: 'back' | 'forward'; seconds: number }) {
  return (
    <svg
      className="skip10"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g transform={direction === 'back' ? undefined : 'translate(24 0) scale(-1 1)'}>
        <path d="M5.2 9.2A8 8 0 1 1 4 14" />
        <path d="M4.6 3.8v5.6h5.6" />
      </g>
      <text
        x="12"
        y="15.3"
        textAnchor="middle"
        fontSize="7.6"
        fontWeight="800"
        fill="currentColor"
        stroke="none"
        fontFamily="Manrope Variable, Manrope, sans-serif"
      >
        {seconds}
      </text>
    </svg>
  );
}

function getErrorCopy(
  code: number | null,
  isLiveStream = false,
): { title: string; message: string; retryable: boolean } {
  switch (code) {
    case 101:
    case 150:
      if (isLiveStream) {
        return {
          title: 'This live stream is not available here',
          message:
            'The broadcast may have ended or moved to a new video, or YouTube blocked this embed. Use Refresh live to find the current stream for this channel, or open it on YouTube.',
          retryable: true,
        };
      }
      return {
        title: 'YouTube blocked this video here',
        message:
          'YouTube often asks shared, cloud, or signed-out browsers to sign in and confirm you are not a bot. The creator may also have turned off embedding. Open it on YouTube, or use mootube in your own browser.',
        retryable: true,
      };
    case 100:
      if (isLiveStream) {
        return {
          title: 'This live stream has ended',
          message:
            'The broadcast is no longer at this video. Use Refresh live to find the current stream for this channel, or open it on YouTube.',
          retryable: false,
        };
      }
      return {
        title: 'This video is not available',
        message: 'YouTube says it is private, deleted, age-restricted, or blocked in your region. Open it on YouTube to check.',
        retryable: false,
      };
    case 2:
      return {
        title: 'That video link looks broken',
        message: 'Check the link or paste it again.',
        retryable: false,
      };
    case 5:
      return {
        title: "This video can't play in this browser",
        message: 'Try another browser, or open it on YouTube instead.',
        retryable: true,
      };
    case -1:
      return {
        title: "The player didn't load",
        message: 'Check your internet connection, then try again. Your saved videos and queue are safe.',
        retryable: true,
      };
    default:
      return {
        title: 'Something went wrong with this video',
        message: 'Try again, or open it on YouTube instead.',
        retryable: true,
      };
  }
}

export function Player({
  videoId,
  title,
  startAt,
  autoplay,
  isLiveStream = false,
  theater,
  focus,
  onToggleTheater,
  onToggleFocus,
  onReadyMeta,
  onProgress,
  onPause,
  onEnded,
  onNext,
  onError,
  onRefreshLive,
  liveRefreshBusy = false,
}: PlayerProps) {
  const { settings: customization, updatePlayer } = useCustomization();
  const prefs = customization.player;
  const [status, setStatus] = useState<PlayerStatus>('loading');
  const [errorCode, setErrorCode] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(() => Math.min(100, Math.max(0, Math.round(prefs.defaultVolume))));
  const [muted, setMuted] = useState(() => prefs.startMuted);
  const [rate, setRate] = useState(() => (SPEEDS.includes(prefs.defaultRate) ? prefs.defaultRate : 1));
  const [loop, setLoop] = useState(() => prefs.loopByDefault);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const mountRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const speedWrapRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const readyRef = useRef(false);
  const statusRef = useRef<PlayerStatus>('loading');
  const errorRef = useRef<number | null>(null);
  const autoplayRef = useRef(autoplay);
  const startAtRef = useRef(startAt ?? 0);
  const volumeRef = useRef(volume);
  const mutedRef = useRef(muted);
  const rateRef = useRef(rate);
  const loopRef = useRef(loop);
  const speedOpenRef = useRef(speedOpen);

  volumeRef.current = volume;
  mutedRef.current = muted;
  rateRef.current = rate;
  loopRef.current = loop;
  speedOpenRef.current = speedOpen;

  const callbacks = useRef({ onReadyMeta, onProgress, onPause, onEnded, onToggleTheater, onToggleFocus, onNext, onError });
  callbacks.current = { onReadyMeta, onProgress, onPause, onEnded, onToggleTheater, onToggleFocus, onNext, onError };

  const setStatusSafe = (next: PlayerStatus) => {
    statusRef.current = next;
    setStatus(next);
  };

  useEffect(() => {
    let cancelled = false;
    const host = mountRef.current;
    if (!host) return;

    /* A new live broadcast ID can arrive without unmounting this component. */
    errorRef.current = null;
    readyRef.current = false;
    setErrorCode(null);
    setStatusSafe('loading');
    setCurrentTime(0);
    setDuration(0);

    /* Let the IFrame API replace an element it owns, not a node managed by React. */
    const target = document.createElement('div');
    target.style.width = '100%';
    target.style.height = '100%';
    host.appendChild(target);

    loadYouTubeAPI()
      .then((YT) => {
        if (cancelled) {
          target.remove();
          return;
        }

        const playerVars: Record<string, unknown> = {
          autoplay: autoplayRef.current ? 1 : 0,
          controls: 0,
          disablekb: 1,
          enablejsapi: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin,
        };
        if (startAtRef.current > 0) playerVars.start = Math.floor(startAtRef.current);

        playerRef.current = new YT.Player(target, {
          width: '100%',
          height: '100%',
          videoId,
          host: 'https://www.youtube.com',
          playerVars,
          events: {
            onReady: (event: { target: any }) => {
              if (cancelled) return;
              const player = event.target;
              playerRef.current = player;
              readyRef.current = true;
              try {
                player.setVolume(volumeRef.current);
                if (mutedRef.current) player.mute();
                player.setPlaybackRate(rateRef.current);
              } catch {
                /* Some setters are only ready after the first state change. */
              }

              try {
                const data = player.getVideoData?.();
                if (data && (data.title || data.author)) {
                  callbacks.current.onReadyMeta({
                    title: data.title || 'YouTube video',
                    author: data.author || 'YouTube',
                  });
                }
              } catch {
                /* Metadata is optional; playback still works. */
              }

              if (autoplayRef.current) {
                setStatusSafe('buffering');
                try {
                  player.playVideo();
                } catch {
                  setStatusSafe('unstarted');
                }
              } else {
                setStatusSafe('unstarted');
              }
            },
            onStateChange: (event: { data: number; target: any }) => {
              if (cancelled || errorRef.current !== null) return;
              const player = event.target;
              const state = event.data;

              if (state === 1) {
                setStatusSafe('playing');
              } else if (state === 2) {
                setStatusSafe('paused');
                callbacks.current.onPause();
              } else if (state === 3) {
                setStatusSafe('buffering');
              } else if (state === 0) {
                setStatusSafe('ended');
                if (loopRef.current) {
                  try {
                    player.seekTo(0, true);
                    player.playVideo();
                    setStatusSafe('buffering');
                  } catch {
                    callbacks.current.onEnded();
                  }
                } else {
                  callbacks.current.onEnded();
                }
              } else if (state === -1 || state === 5) {
                if (statusRef.current !== 'paused') setStatusSafe('unstarted');
              }
            },
            onError: (event: { data: number }) => {
              if (cancelled) return;
              errorRef.current = event.data;
              setErrorCode(event.data);
              setStatusSafe('error');
              callbacks.current.onError?.(event.data);
            },
          },
        });
      })
      .catch(() => {
        if (cancelled) return;
        errorRef.current = -1;
        setErrorCode(-1);
        setStatusSafe('error');
      });

    return () => {
      cancelled = true;
      const player = playerRef.current;
      playerRef.current = null;
      readyRef.current = false;
      try {
        if (player && typeof player.destroy === 'function') player.destroy();
      } catch {
        /* The iframe may already be gone. */
      }
      if (target.parentNode) target.remove();
    };
  }, [videoId]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const player = playerRef.current;
      if (!player || !readyRef.current || statusRef.current === 'error') return;

      let time = 0;
      let total = 0;
      try {
        time = Number(player.getCurrentTime?.() ?? 0);
        total = Number(player.getDuration?.() ?? 0);
      } catch {
        return;
      }

      const safeTime = Number.isFinite(time) ? Math.max(0, time) : 0;
      const safeTotal = Number.isFinite(total) ? Math.max(0, total) : 0;
      setCurrentTime(safeTime);
      setDuration(safeTotal);
      callbacks.current.onProgress(safeTime, safeTotal);
    }, 500);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(document.fullscreenElement === frameRef.current);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!speedOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (speedWrapRef.current && !speedWrapRef.current.contains(event.target as Node)) {
        setSpeedOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [speedOpen]);

  const togglePlay = () => {
    const player = playerRef.current;
    if (!player || !readyRef.current || errorRef.current !== null) return;
    const current = statusRef.current;
    try {
      if (current === 'playing' || current === 'buffering') {
        player.pauseVideo();
      } else if (current === 'ended') {
        player.seekTo(0, true);
        player.playVideo();
        setStatusSafe('buffering');
      } else {
        player.playVideo();
        setStatusSafe('buffering');
      }
    } catch {
      /* Ignore races while the iframe is being created. */
    }
  };

  const seekBy = (delta: number) => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;
    try {
      const total = Number(player.getDuration?.() ?? 0);
      if (!Number.isFinite(total) || total <= 0) return;
      const now = Number(player.getCurrentTime?.() ?? 0);
      const target = Math.max(0, Math.min(now + delta, Math.max(0, total - 0.25)));
      player.seekTo(target, true);
      setCurrentTime(target);
    } catch {
      /* Ignore. */
    }
  };

  const seekToValue = (seconds: number) => {
    const player = playerRef.current;
    if (!player || !readyRef.current || duration <= 0) return;
    const target = Math.max(0, Math.min(seconds, Math.max(0, duration - 0.25)));
    try {
      player.seekTo(target, true);
      setCurrentTime(target);
    } catch {
      /* Ignore. */
    }
  };

  const setVolumeTo = (value: number) => {
    const next = Math.max(0, Math.min(100, Math.round(value)));
    setVolume(next);
    updatePlayer({ defaultVolume: next });
    const player = playerRef.current;
    if (!player || !readyRef.current) return;
    try {
      player.setVolume(next);
      if (next > 0 && mutedRef.current) {
        player.unMute();
        mutedRef.current = false;
        setMuted(false);
        updatePlayer({ startMuted: false });
      }
    } catch {
      /* Ignore. */
    }
  };

  const toggleMute = () => {
    const player = playerRef.current;
    const nextMuted = !mutedRef.current;
    if (!nextMuted && volumeRef.current === 0) {
      setVolume(60);
      volumeRef.current = 60;
      updatePlayer({ defaultVolume: 60 });
      try {
        player?.setVolume(60);
      } catch {
        /* Ignore. */
      }
    }
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    updatePlayer({ startMuted: nextMuted });
    if (player && readyRef.current) {
      try {
        if (nextMuted) player.mute();
        else player.unMute();
      } catch {
        /* Ignore. */
      }
    }
  };

  const setRateValue = (next: number) => {
    setRate(next);
    updatePlayer({ defaultRate: next });
    const player = playerRef.current;
    if (player && readyRef.current) {
      try {
        player.setPlaybackRate(next);
      } catch {
        /* Ignore. */
      }
    }
    setSpeedOpen(false);
  };

  const toggleLoop = () => {
    const next = !loopRef.current;
    loopRef.current = next;
    setLoop(next);
    updatePlayer({ loopByDefault: next });
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
      return;
    }
    const frame = frameRef.current;
    if (!frame || typeof frame.requestFullscreen !== 'function') {
      notify('Fullscreen is not available in this browser.');
      return;
    }
    frame.requestFullscreen().catch(() => notify('Fullscreen is not available here.'));
  };

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if (document.body.classList.contains('modal-open')) return;
      if (!prefs.keyboardShortcuts) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      const isSpace = event.code === 'Space' || key === ' ';
      let handled = true;

      if (isSpace || key === 'k') {
        togglePlay();
      } else if (key === 'arrowleft') {
        seekBy(-prefs.seekSeconds);
      } else if (key === 'arrowright') {
        seekBy(prefs.seekSeconds);
      } else if (key === 'j') {
        seekBy(-prefs.seekSeconds);
      } else if (key === 'l') {
        seekBy(prefs.seekSeconds);
      } else if (key === 'm') {
        toggleMute();
      } else if (key === 'f') {
        toggleFullscreen();
      } else if (key === 't') {
        callbacks.current.onToggleTheater();
      } else if (key === 'z') {
        callbacks.current.onToggleFocus();
      } else if (key === 'n') {
        callbacks.current.onNext();
      } else if (key === 'escape') {
        if (speedOpenRef.current) {
          setSpeedOpen(false);
        } else if (document.fullscreenElement) {
          handled = false;
        } else if (focus) {
          callbacks.current.onToggleFocus();
        } else if (theater) {
          callbacks.current.onToggleTheater();
        } else {
          handled = false;
        }
      } else {
        handled = false;
      }

      if (handled) event.preventDefault();
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
    // Actions read from refs, so only the layout and shortcut settings refresh this listener.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus, theater, prefs.keyboardShortcuts, prefs.seekSeconds]);

  const live = isLiveStream;
  const isPlaying = status === 'playing' || status === 'buffering';
  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const showPlayOverlay = errorCode === null && (status === 'unstarted' || status === 'paused');
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 50 ? Volume1 : Volume2;
  const errorInfo = getErrorCopy(errorCode, live);

  return (
    <div className="player-frame" ref={frameRef} data-state={status}>
      <div className="player-stage">
        <div className="yt-mount" ref={mountRef} />

        {status === 'loading' && errorCode === null ? (
          <div className="player-veil player-veil-loading">
            <span className="spinner" aria-hidden="true" />
            <p>Warming up the player…</p>
          </div>
        ) : null}

        {status === 'buffering' && errorCode === null ? (
          <div className="player-buffering" aria-hidden="true">
            <span className="spinner" />
          </div>
        ) : null}

        {showPlayOverlay ? (
          <button
            type="button"
            className="player-veil player-play-veil"
            onClick={togglePlay}
            aria-label={`Play ${title}`}
          >
            <span className="big-play">
              <Play size={30} fill="currentColor" strokeWidth={0} />
            </span>
          </button>
        ) : null}

        {status === 'ended' && errorCode === null ? (
          <div className="player-veil player-ended-veil">
            <span className="big-play big-play-small" aria-hidden="true">
              {live ? <RefreshCw size={24} /> : <RotateCcw size={24} />}
            </span>
            <p>{live ? 'This live stream ended.' : "That's a wrap."}</p>
            <div className="player-ended-actions">
              {live && onRefreshLive ? (
                <button
                  type="button"
                  className="btn btn-lime btn-sm"
                  onClick={onRefreshLive}
                  disabled={liveRefreshBusy}
                >
                  <RefreshCw size={15} className={liveRefreshBusy ? 'spin' : ''} />
                  {liveRefreshBusy ? 'Finding live…' : 'Refresh live'}
                </button>
              ) : (
                <button type="button" className="btn btn-lime btn-sm" onClick={togglePlay}>
                  <Play size={15} fill="currentColor" strokeWidth={0} />
                  Replay
                </button>
              )}
              {live ? (
                <a
                  className="btn btn-ghost btn-sm"
                  href={youtubeWatchUrl(videoId)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open on YouTube
                </a>
              ) : (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => callbacks.current.onNext()}>
                  <ListVideo size={15} />
                  Play next
                </button>
              )}
            </div>
          </div>
        ) : null}

        {errorCode !== null ? (
          <div className="player-veil error-veil" role="alert">
            <div className="error-card">
              <span className="error-icon">
                {errorCode === -1 ? <WifiOff size={22} /> : <CircleAlert size={22} />}
              </span>
              <h3>{errorInfo.title}</h3>
              <p>{errorInfo.message}</p>
              <div className="error-actions">
                <a
                  className="btn btn-lime btn-sm"
                  href={youtubeWatchUrl(videoId, startAt)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open on YouTube
                  <ExternalLink size={14} />
                </a>
                {live && onRefreshLive ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={onRefreshLive}
                    disabled={liveRefreshBusy}
                  >
                    <RefreshCw size={14} className={liveRefreshBusy ? 'spin' : ''} />
                    {liveRefreshBusy ? 'Finding live…' : 'Refresh live'}
                  </button>
                ) : null}
                {errorInfo.retryable ? (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.location.reload()}>
                    Try again
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="player-controls">
        <div className="seek-row">
          {live ? (
            <div className="live-track">
              <span className="live-dot" />
              <span>Live stream</span>
            </div>
          ) : (
            <input
              type="range"
              className="range seek-range"
              min={0}
              max={duration > 0 ? duration : 1}
              step={0.1}
              value={duration > 0 ? Math.min(currentTime, duration) : 0}
              onChange={(event) => seekToValue(Number(event.target.value))}
              style={{ '--fill': `${progressPercent}%` } as CSSProperties}
              aria-label="Seek"
              aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
              disabled={duration <= 0 || status === 'error'}
            />
          )}
        </div>

        <div className="controls-row">
          <div className="controls-left">
            <button
              type="button"
              className="ctl-btn ctl-play"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              data-tip={isPlaying ? 'Pause (K)' : 'Play (K)'}
              disabled={status === 'error' || status === 'loading'}
            >
              {isPlaying ? (
                <Pause size={20} fill="currentColor" strokeWidth={0} />
              ) : (
                <Play size={20} fill="currentColor" strokeWidth={0} />
              )}
            </button>

            {prefs.show.skip ? (
              <>
                <button
                  type="button"
                  className="ctl-btn ctl-hide-sm"
                  onClick={() => seekBy(-prefs.seekSeconds)}
                  aria-label={`Back ${prefs.seekSeconds} seconds`}
                  data-tip={`Back ${prefs.seekSeconds}s (J)`}
                  disabled={live || duration <= 0 || status === 'error'}
                >
                  <SkipButton direction="back" seconds={prefs.seekSeconds} />
                </button>
                <button
                  type="button"
                  className="ctl-btn ctl-hide-sm"
                  onClick={() => seekBy(prefs.seekSeconds)}
                  aria-label={`Forward ${prefs.seekSeconds} seconds`}
                  data-tip={`Forward ${prefs.seekSeconds}s (L)`}
                  disabled={live || duration <= 0 || status === 'error'}
                >
                  <SkipButton direction="forward" seconds={prefs.seekSeconds} />
                </button>
              </>
            ) : null}

            {prefs.show.volume ? (
            <div className="volume-wrap">
              <button
                type="button"
                className="ctl-btn"
                onClick={toggleMute}
                aria-label={muted || volume === 0 ? 'Unmute' : 'Mute'}
                data-tip={muted || volume === 0 ? 'Unmute (M)' : 'Mute (M)'}
              >
                <VolumeIcon size={20} />
              </button>
              <input
                type="range"
                className="range volume-range"
                min={0}
                max={100}
                step={1}
                value={muted ? 0 : volume}
                onChange={(event) => setVolumeTo(Number(event.target.value))}
                style={{ '--fill': `${muted ? 0 : volume}%` } as CSSProperties}
                aria-label="Volume"
              />
            </div>
            ) : null}

            {prefs.show.time ? (
            <div className="time-label" aria-live="off">
              {live ? (
                <span className="live-label">
                  <span className="live-dot" />
                  LIVE
                </span>
              ) : (
                <>
                  <span>{formatTime(currentTime)}</span>
                  <span className="time-divider">/</span>
                  <span className="time-total">{formatTime(duration)}</span>
                </>
              )}
            </div>
            ) : null}
          </div>

          <div className="controls-right">
            {prefs.show.loop ? (
              <button
                type="button"
                className={`ctl-btn ctl-hide-sm${loop ? ' is-on' : ''}`}
                onClick={toggleLoop}
                aria-label={loop ? 'Turn loop off' : 'Loop this video'}
                aria-pressed={loop}
                data-tip={loop ? 'Loop on' : 'Loop'}
              >
                <Repeat2 size={19} />
              </button>
            ) : null}

            {prefs.show.speed ? (
            <div className="speed-wrap" ref={speedWrapRef}>
              <button
                type="button"
                className={`ctl-btn speed-trigger${speedOpen ? ' is-on' : ''}`}
                onClick={() => setSpeedOpen((value) => !value)}
                aria-haspopup="menu"
                aria-expanded={speedOpen}
                aria-label={`Playback speed ${rate} times`}
                data-tip="Playback speed"
              >
                {rate === 1 ? '1×' : `${rate}×`}
              </button>
              {speedOpen ? (
                <div className="speed-menu" role="menu" aria-label="Playback speed">
                  <p className="speed-menu-title">Playback speed</p>
                  {SPEEDS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="menuitemradio"
                      aria-checked={rate === option}
                      className={`speed-option${rate === option ? ' is-active' : ''}`}
                      onClick={() => setRateValue(option)}
                    >
                      <span>{option === 1 ? 'Normal' : `${option}×`}</span>
                      {rate === option ? <Check size={15} /> : null}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            ) : null}

            {prefs.show.theater ? (
              <button
                type="button"
                className={`ctl-btn ctl-hide-sm${theater ? ' is-on' : ''}`}
                onClick={() => callbacks.current.onToggleTheater()}
                aria-label={theater ? 'Exit theater mode' : 'Theater mode'}
                aria-pressed={theater}
                data-tip="Theater (T)"
              >
                <RectangleHorizontal size={20} />
              </button>
            ) : null}

            {prefs.show.focus ? (
              <button
                type="button"
                className={`ctl-btn${focus ? ' is-on' : ''}`}
                onClick={() => callbacks.current.onToggleFocus()}
                aria-label={focus ? 'Exit focus mode' : 'Focus mode'}
                aria-pressed={focus}
                data-tip="Focus (Z)"
              >
                <Focus size={20} />
              </button>
            ) : null}

            <button
              type="button"
              className="ctl-btn"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              data-tip={isFullscreen ? 'Exit fullscreen (F)' : 'Fullscreen (F)'}
            >
              {isFullscreen ? <Minimize size={19} /> : <Maximize size={19} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

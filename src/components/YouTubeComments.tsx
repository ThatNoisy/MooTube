import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  AlertCircle,
  Info,
  KeyRound,
  MessageSquare,
  RefreshCw,
  ThumbsUp,
} from 'lucide-react';
import { useGoogle } from '../lib/google';
import { GoogleApiError } from '../lib/googleApi';
import { compactNumber } from '../lib/display';
import { notify } from '../lib/toast';
import { formatRelativeTime } from '../lib/youtube';
import {
  fetchComments,
  postComment,
  type YouTubeComment,
  type YouTubeReadAuth,
} from '../lib/youtubeData';
import { GoogleMark } from './GoogleMark';
import { ProfileAvatar } from './ProfileAvatar';

interface YouTubeCommentsProps {
  videoId: string;
  commentCount?: number;
}

type LoadState = 'gate' | 'loading' | 'ready' | 'error';

interface CommentErrorInfo {
  message: string;
  setup: boolean;
}

function describeError(error: unknown): CommentErrorInfo {
  if (error instanceof GoogleApiError) {
    if (error.code === 'bad_key' || error.code === 'permission' || error.code === 'api_disabled') {
      return { message: error.message, setup: true };
    }
    if (error.code === 'unauthorized') {
      return { message: 'Your Google session ended. Sign in again to load or post comments.', setup: true };
    }
    return { message: error.message, setup: error.code === 'quota' };
  }
  if (error instanceof Error) return { message: error.message, setup: false };
  return { message: 'Something went wrong while talking to YouTube. Try again.', setup: false };
}

function parseTime(value: string): number {
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : Date.now();
}

function CommentAvatar({ comment }: { comment: YouTubeComment }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [comment.authorAvatar]);

  const initial = comment.author.trim().charAt(0).toUpperCase() || 'Y';

  return (
    <span className="yt-comment-avatar" aria-hidden="true">
      {comment.authorAvatar && !failed ? (
        <img
          src={comment.authorAvatar}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        initial
      )}
    </span>
  );
}

function CommentView({
  comment,
  isReply = false,
  actions,
  children,
}: {
  comment: YouTubeComment;
  isReply?: boolean;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <article className={`yt-comment${isReply ? ' is-reply' : ''}`}>
      <CommentAvatar comment={comment} />
      <div className="yt-comment-main">
        <div className="yt-comment-meta">
          <strong>{comment.author}</strong>
          <span>{formatRelativeTime(parseTime(comment.publishedAt))}</span>
        </div>
        <p className="yt-comment-text">{comment.text}</p>
        <div className="yt-comment-actions">
          <span className="yt-comment-likes" title="Likes on YouTube">
            <ThumbsUp size={13} aria-hidden="true" />
            {compactNumber(comment.likeCount)}
          </span>
          {actions}
        </div>
        {children}
      </div>
    </article>
  );
}

export function YouTubeComments({ videoId, commentCount }: YouTubeCommentsProps) {
  const {
    apiKey,
    token,
    hasWriteAccess,
    status,
    configured,
    profile,
    openSetup,
    grantWriteAccess,
    expireSession,
  } = useGoogle();

  const readAuth = useMemo<YouTubeReadAuth | null>(() => {
    if (hasWriteAccess && token) return { token };
    if (apiKey) return { apiKey };
    return null;
  }, [hasWriteAccess, token, apiKey]);

  const [order, setOrder] = useState<'relevance' | 'time'>('relevance');
  const [comments, setComments] = useState<YouTubeComment[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(undefined);
  const [totalResults, setTotalResults] = useState<number | undefined>(undefined);
  const [loadState, setLoadState] = useState<LoadState>('gate');
  const [errorInfo, setErrorInfo] = useState<CommentErrorInfo | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);

  const [commentText, setCommentText] = useState('');
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [addedCount, setAddedCount] = useState(0);

  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyPosting, setReplyPosting] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const replyRef = useRef<HTMLTextAreaElement>(null);

  const busyConnecting = status === 'connecting';
  const canWrite = hasWriteAccess && Boolean(token);

  useEffect(() => {
    if (!readAuth) {
      setComments([]);
      setNextPageToken(undefined);
      setTotalResults(undefined);
      setErrorInfo(null);
      setLoadState('gate');
      return;
    }

    const controller = new AbortController();
    setLoadState('loading');
    setErrorInfo(null);
    setMoreError(null);
    setComments([]);
    setNextPageToken(undefined);

    fetchComments(videoId, readAuth, { order, signal: controller.signal })
      .then((page) => {
        if (controller.signal.aborted) return;
        setComments(page.comments);
        setNextPageToken(page.nextPageToken);
        setTotalResults(page.totalResults);
        setLoadState('ready');
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === 'AbortError') return;
        if (error instanceof GoogleApiError && error.code === 'unauthorized') expireSession();
        setErrorInfo(describeError(error));
        setLoadState('error');
      });

    return () => controller.abort();
  }, [videoId, order, readAuth, refreshTick, expireSession]);

  useEffect(() => {
    setReplyTargetId(null);
    setReplyText('');
    setReplyError(null);
    setPostError(null);
  }, [videoId]);

  useEffect(() => {
    if (replyTargetId) replyRef.current?.focus();
  }, [replyTargetId]);

  const handleConnect = async () => {
    if (busyConnecting) return;
    if (!configured) {
      openSetup();
      return;
    }
    const ok = await grantWriteAccess();
    if (ok) setRefreshTick((value) => value + 1);
  };

  const retryLoad = () => setRefreshTick((value) => value + 1);

  const loadMore = async () => {
    if (!readAuth || !nextPageToken || loadingMore) return;
    setLoadingMore(true);
    setMoreError(null);
    try {
      const page = await fetchComments(videoId, readAuth, { order, pageToken: nextPageToken });
      setComments((previous) => {
        const seen = new Set(previous.map((item) => item.id));
        return [...previous, ...page.comments.filter((item) => !seen.has(item.id))];
      });
      setNextPageToken(page.nextPageToken);
    } catch (error) {
      if (error instanceof GoogleApiError && error.code === 'unauthorized') expireSession();
      setMoreError(describeError(error).message);
    } finally {
      setLoadingMore(false);
    }
  };

  const handlePost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = commentText.trim();
    if (!text || posting || !token || !canWrite) return;
    setPosting(true);
    setPostError(null);
    try {
      const created = await postComment({ videoId, text }, token);
      setComments((previous) => [created, ...previous]);
      setCommentText('');
      setAddedCount((value) => value + 1);
      notify('Comment posted on YouTube');
    } catch (error) {
      if (error instanceof GoogleApiError && error.code === 'unauthorized') expireSession();
      setPostError(describeError(error).message);
    } finally {
      setPosting(false);
    }
  };

  const handleReply = async (event: FormEvent<HTMLFormElement>, parentId: string) => {
    event.preventDefault();
    const text = replyText.trim();
    if (!text || replyPosting || !token || !canWrite) return;
    setReplyPosting(true);
    setReplyError(null);
    try {
      const created = await postComment({ videoId, text, parentId }, token);
      setComments((previous) =>
        previous.map((item) =>
          item.id === parentId ? { ...item, replies: [...item.replies, created] } : item,
        ),
      );
      setReplyText('');
      setReplyTargetId(null);
      notify('Reply posted on YouTube');
    } catch (error) {
      if (error instanceof GoogleApiError && error.code === 'unauthorized') expireSession();
      setReplyError(describeError(error).message);
    } finally {
      setReplyPosting(false);
    }
  };

  const baseCount = commentCount ?? totalResults;
  const shownCount = baseCount !== undefined ? baseCount + addedCount : undefined;

  return (
    <section className="yt-comments" aria-labelledby="yt-comments-title">
      <header className="yt-comments-head">
        <div className="yt-comments-title-wrap">
          <span className="yt-comments-mark" aria-hidden="true">
            <MessageSquare size={18} />
          </span>
          <div>
            <p className="section-eyebrow">From YouTube</p>
            <h2 id="yt-comments-title">
              Comments
              {shownCount !== undefined ? (
                <span className="yt-comments-count">{compactNumber(shownCount)}</span>
              ) : null}
            </h2>
          </div>
        </div>
        <div className="yt-comments-tools">
          {readAuth && loadState !== 'gate' ? (
            <div className="yt-comments-sort" role="group" aria-label="Sort comments">
              <button
                type="button"
                className={order === 'relevance' ? 'is-active' : ''}
                aria-pressed={order === 'relevance'}
                onClick={() => setOrder('relevance')}
              >
                Top
              </button>
              <button
                type="button"
                className={order === 'time' ? 'is-active' : ''}
                aria-pressed={order === 'time'}
                onClick={() => setOrder('time')}
              >
                Newest
              </button>
            </div>
          ) : null}
          {readAuth ? (
            <button
              type="button"
              className="yt-comments-refresh"
              onClick={retryLoad}
              disabled={loadState === 'loading'}
              aria-label="Refresh comments"
              title="Refresh comments"
            >
              <RefreshCw size={14} className={loadState === 'loading' ? 'spin' : ''} />
            </button>
          ) : null}
        </div>
      </header>

      {!readAuth ? (
        <div className="yt-comments-gate">
          <div className="yt-comments-gate-mark" aria-hidden="true">
            <MessageSquare size={20} />
          </div>
          <div className="yt-comments-gate-text">
            <h3>Bring the conversation with you</h3>
            <p>
              Comments, like counts, and live viewer numbers come from YouTube&apos;s official Data
              API. Add a YouTube Data API key to read them, or turn on YouTube likes and comments.
              MooTube has no server that stores them.
            </p>
            <div className="yt-comments-gate-actions">
              {configured ? (
                <button
                  type="button"
                  className="btn btn-lime btn-sm"
                  onClick={() => void handleConnect()}
                  disabled={busyConnecting}
                >
                  <GoogleMark />
                  {busyConnecting ? 'Connecting…' : 'Turn on YouTube likes & comments'}
                </button>
              ) : null}
              <button type="button" className="btn btn-ghost btn-sm" onClick={openSetup}>
                <KeyRound size={14} />
                Google setup
              </button>
            </div>
            <p className="yt-comments-gate-note">
              <Info size={13} aria-hidden="true" />
              A Data API key reads public data. Posting a comment or liking a video needs the
              optional Google permission. MooTube never posts or likes on its own.
            </p>
          </div>
        </div>
      ) : (
        <>
          {canWrite && profile ? (
            <form className="yt-composer" onSubmit={handlePost}>
              <ProfileAvatar profile={profile} size="sm" />
              <div className="yt-composer-main">
                <textarea
                  className="yt-composer-input"
                  value={commentText}
                  onChange={(event) => {
                    setCommentText(event.target.value);
                    if (postError) setPostError(null);
                  }}
                  placeholder="Add a comment on YouTube…"
                  rows={2}
                  maxLength={10_000}
                  disabled={posting}
                  aria-label="Add a comment on YouTube"
                />
                {postError ? (
                  <p className="yt-comment-error" role="alert">
                    <AlertCircle size={14} aria-hidden="true" />
                    {postError}
                  </p>
                ) : null}
                <div className="yt-composer-foot">
                  <span className="yt-composer-count">{commentText.length.toLocaleString()} / 10,000</span>
                  <button
                    type="submit"
                    className="btn btn-lime btn-sm"
                    disabled={!commentText.trim() || posting}
                  >
                    {posting ? 'Posting…' : 'Post comment'}
                  </button>
                </div>
              </div>
            </form>
          ) : null}

          {loadState === 'loading' ? (
            <div className="yt-comments-loading" role="status">
              <span className="spinner" aria-hidden="true" />
              Loading comments from YouTube…
            </div>
          ) : null}

          {loadState === 'error' && errorInfo ? (
            <div className="inline-error yt-comments-error" role="alert">
              <AlertCircle size={17} />
              <div>
                <strong>Could not load comments</strong>
                <span>{errorInfo.message}</span>
                <div className="inline-error-actions">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={retryLoad}>
                    <RefreshCw size={14} />
                    Try again
                  </button>
                  {errorInfo.setup ? (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={openSetup}>
                      <KeyRound size={14} />
                      Google setup
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {loadState === 'ready' ? (
            comments.length > 0 ? (
              <div className="yt-comments-list">
                {comments.map((comment) => (
                  <CommentView
                    key={comment.id || `${comment.author}:${comment.publishedAt}`}
                    comment={comment}
                    actions={
                      canWrite ? (
                        <button
                          type="button"
                          className="yt-comment-reply-btn"
                          onClick={() => {
                            const next = replyTargetId === comment.id ? null : comment.id;
                            setReplyTargetId(next);
                            setReplyText('');
                            setReplyError(null);
                          }}
                        >
                          {replyTargetId === comment.id ? 'Cancel reply' : 'Reply'}
                        </button>
                      ) : null
                    }
                  >
                    {comment.replies.length > 0 ? (
                      <div className="yt-comment-replies">
                        {comment.replies.map((reply) => (
                          <CommentView
                            key={reply.id || `${reply.author}:${reply.publishedAt}`}
                            comment={reply}
                            isReply
                          />
                        ))}
                      </div>
                    ) : null}

                    {canWrite && replyTargetId === comment.id ? (
                      <form
                        className="yt-reply-form"
                        onSubmit={(event) => void handleReply(event, comment.id)}
                      >
                        <textarea
                          ref={replyRef}
                          className="yt-composer-input"
                          value={replyText}
                          onChange={(event) => {
                            setReplyText(event.target.value);
                            if (replyError) setReplyError(null);
                          }}
                          placeholder={`Reply to ${comment.author} on YouTube…`}
                          rows={2}
                          maxLength={10_000}
                          disabled={replyPosting}
                          aria-label={`Reply to ${comment.author} on YouTube`}
                        />
                        {replyError ? (
                          <p className="yt-comment-error" role="alert">
                            <AlertCircle size={14} aria-hidden="true" />
                            {replyError}
                          </p>
                        ) : null}
                        <div className="yt-form-actions">
                          <button
                            type="button"
                            className="yt-comment-reply-btn"
                            onClick={() => {
                              setReplyTargetId(null);
                              setReplyError(null);
                            }}
                            disabled={replyPosting}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="btn btn-lime btn-sm"
                            disabled={!replyText.trim() || replyPosting}
                          >
                            {replyPosting ? 'Posting…' : 'Post reply'}
                          </button>
                        </div>
                      </form>
                    ) : null}
                  </CommentView>
                ))}
              </div>
            ) : (
              <div className="yt-comments-empty">
                <MessageSquare size={22} aria-hidden="true" />
                <div>
                  <strong>No comments yet</strong>
                  <span>Be the first to comment on YouTube.</span>
                </div>
              </div>
            )
          ) : null}

          {moreError ? (
            <p className="yt-comment-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              {moreError}
            </p>
          ) : null}

          {loadState === 'ready' && nextPageToken ? (
            <div className="yt-comments-more">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => void loadMore()}
                disabled={loadingMore}
              >
                {loadingMore ? <RefreshCw size={14} className="spin" /> : null}
                {loadingMore ? 'Loading…' : 'Load more comments'}
              </button>
            </div>
          ) : null}

          {!canWrite ? (
            <div className="yt-comments-connect">
              <div>
                <strong>
                  {status === 'signed-in'
                    ? 'Like on YouTube or join the comments'
                    : 'Join the conversation on YouTube'}
                </strong>
                <p>
                  {configured
                    ? 'Turn on YouTube likes and comments to post as your Google account. You grant this once; MooTube acts only when you press Like, Post, or Reply.'
                    : 'Google setup connects likes and comments. MooTube acts only when you press Like, Post, or Reply.'}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => void handleConnect()}
                disabled={busyConnecting}
              >
                {configured ? <GoogleMark /> : <KeyRound size={14} />}
                {busyConnecting
                  ? 'Connecting…'
                  : configured
                    ? 'Turn on YouTube likes & comments'
                    : 'Open Google setup'}
              </button>
            </div>
          ) : null}

          <p className="yt-comments-foot">
            <Info size={13} aria-hidden="true" />
            Comments and likes live on YouTube. MooTube reads them with the official YouTube Data
            API and only posts or likes when you press the button. Some videos turn comments off.
          </p>
        </>
      )}
    </section>
  );
}

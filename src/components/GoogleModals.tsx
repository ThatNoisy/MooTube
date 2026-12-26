import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink, KeyRound, X } from 'lucide-react';
import { useGoogle } from '../lib/google';
import { navigate } from '../lib/router';
import { notify } from '../lib/toast';
import { GoogleMark } from './GoogleMark';

const CONSOLE_LINKS = {
  project: 'https://console.cloud.google.com/projectcreate',
  api: 'https://console.cloud.google.com/apis/library/youtube.googleapis.com',
  consent: 'https://console.cloud.google.com/apis/credentials/consent',
  credentials: 'https://console.cloud.google.com/apis/credentials',
};

function useModalChrome(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    document.body.classList.add('modal-open');
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);
}

export function GoogleModals() {
  const {
    setupOpen,
    authError,
    closeSetup,
    clearAuthError,
    openSetup,
    saveClientId,
    saveApiKey,
    signIn,
    status,
    clientId,
    apiKey,
  } = useGoogle();

  const busy = status === 'connecting';
  const [value, setValue] = useState(clientId);
  const [error, setError] = useState<string | null>(null);
  const [apiKeyValue, setApiKeyValue] = useState(apiKey);
  const [apiKeyError, setApiKeyError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const active = setupOpen || Boolean(authError);

  const handleClose = useCallback(() => {
    if (setupOpen && busy) return;
    if (setupOpen) closeSetup();
    else clearAuthError();
  }, [setupOpen, busy, closeSetup, clearAuthError]);

  useModalChrome(active, handleClose);

  useEffect(() => {
    if (!setupOpen) return;
    setValue(clientId);
    setError(null);
    setApiKeyValue(apiKey);
    setApiKeyError(null);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, [setupOpen, clientId, apiKey]);

  useEffect(() => {
    if (setupOpen || !authError) return;
    const timer = window.setTimeout(() => closeRef.current?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, [setupOpen, authError]);

  if (!active) return null;

  const origin = window.location.origin;

  const copyOrigin = async () => {
    try {
      await navigator.clipboard.writeText(origin);
      notify('Origin copied to clipboard');
    } catch {
      notify('Could not copy. Select the origin and copy it manually.');
    }
  };

  const handleSetupSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const trimmed = value.trim();
    if (!trimmed) {
      setError('Paste your Google OAuth Client ID first.');
      inputRef.current?.focus();
      return;
    }
    if (trimmed !== clientId) {
      const validation = saveClientId(trimmed);
      if (validation) {
        setError(validation);
        inputRef.current?.focus();
        return;
      }
    }
    setError(null);
    const ok = await signIn();
    if (ok) {
      closeSetup();
      notify('Signed in with Google');
      navigate('/you');
    }
  };

  const handleApiKeySubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = saveApiKey(apiKeyValue);
    if (validation) {
      setApiKeyError(validation);
      return;
    }
    setApiKeyError(null);
    notify(apiKeyValue.trim() ? 'YouTube API key saved' : 'YouTube API key cleared');
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      {setupOpen ? (
        <section
          className="shortcuts-modal google-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="google-setup-title"
          data-modal="open"
        >
          <header className="modal-head">
            <div className="modal-title-wrap">
              <span className="modal-title-icon is-google">
                <GoogleMark className="gmark gmark-xl" />
              </span>
              <div>
                <p className="modal-kicker">Google setup</p>
                <h2 id="google-setup-title">Bring your YouTube account</h2>
              </div>
            </div>
            <button
              type="button"
              className="modal-close"
              aria-label="Close Google setup"
              onClick={handleClose}
              disabled={busy}
            >
              <X size={20} />
            </button>
          </header>

          <div className="setup-body">
            <p className="setup-intro">
              mootube uses Google&apos;s official sign-in to import the YouTube playlists you choose.
              It never sees your Google password. Playlist import asks only for read access. Posting
              a like or comment asks for a separate write permission when you choose it on a video.
              One free Google OAuth Client ID connects this site.
            </p>

            {authError ? (
              <div className="auth-inline-error" role="alert">
                <strong>{authError.title}</strong>
                <p>{authError.message}</p>
              </div>
            ) : null}

            <ol className="setup-steps">
              <li>
                In <strong>Google Cloud Console</strong>, create a project or pick an existing one.
              </li>
              <li>
                <strong>Enable the YouTube Data API v3</strong> for that project.
              </li>
              <li>
                On the <strong>OAuth consent screen</strong>, choose External. While the app is in
                Testing, add your own Google account as a test user.
              </li>
              <li>
                Create an <strong>OAuth client ID</strong> with application type{' '}
                <strong>Web application</strong>. Under Authorized JavaScript origins, add:
                <span className="origin-box">
                  <code className="origin-code">{origin}</code>
                  <button type="button" className="copy-origin" onClick={copyOrigin}>
                    <Copy size={13} />
                    Copy
                  </button>
                </span>
              </li>
              <li>Copy the Client ID from Google Cloud, paste it below, and continue.</li>
            </ol>

            <div className="setup-links">
              <a className="setup-link" href={CONSOLE_LINKS.project} target="_blank" rel="noreferrer">
                Create a project <ExternalLink size={12} />
              </a>
              <a className="setup-link" href={CONSOLE_LINKS.api} target="_blank" rel="noreferrer">
                Enable YouTube Data API <ExternalLink size={12} />
              </a>
              <a className="setup-link" href={CONSOLE_LINKS.consent} target="_blank" rel="noreferrer">
                OAuth consent screen <ExternalLink size={12} />
              </a>
              <a
                className="setup-link"
                href={CONSOLE_LINKS.credentials}
                target="_blank"
                rel="noreferrer"
              >
                Create credentials <ExternalLink size={12} />
              </a>
            </div>

            <form className="setup-form" onSubmit={handleSetupSubmit}>
              <label className="setup-label" htmlFor="google-client-id">
                Google OAuth Client ID
              </label>
              <input
                ref={inputRef}
                id="google-client-id"
                className="setup-input"
                type="text"
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="1234567890-abc123.apps.googleusercontent.com"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                aria-invalid={error ? true : undefined}
              />
              {error ? (
                <p className="setup-error" role="alert">
                  {error}
                </p>
              ) : null}
              <div className="setup-actions">
                <button type="submit" className="btn btn-lime" disabled={busy}>
                  <GoogleMark />
                  {busy ? 'Connecting…' : 'Continue with Google'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={handleClose} disabled={busy}>
                  Cancel
                </button>
              </div>
              <p className="setup-env-note">
                For your own deploy, you can also set <code>VITE_GOOGLE_CLIENT_ID</code> when you
                build the site. Client IDs are public, not secrets.
              </p>
            </form>

            <div className="setup-api" aria-labelledby="setup-api-title">
              <div className="setup-api-head">
                <span className="setup-api-icon" aria-hidden="true">
                  <KeyRound size={17} />
                </span>
                <div>
                  <p className="modal-kicker">Comments, likes &amp; live</p>
                  <h3 id="setup-api-title">YouTube Data API key</h3>
                </div>
              </div>
              <p className="setup-api-intro">
                A key lets MooTube read public comments, like counts, view counts, and the current
                live broadcast for a channel. It is a public identifier, not a password. You can
                add it without signing in. Write actions such as liking or commenting still need
                the separate Google permission above.
              </p>
              <ol className="setup-steps setup-steps-compact">
                <li>
                  In the same Google Cloud project, open <strong>Credentials</strong> and choose{' '}
                  <strong>Create credentials → API key</strong>.
                </li>
                <li>
                  Restrict the key to <strong>YouTube Data API v3</strong> and, for a website key,
                  add your site under <strong>Website restrictions</strong>.
                </li>
              </ol>
              <div className="setup-links">
                <a
                  className="setup-link"
                  href={CONSOLE_LINKS.credentials}
                  target="_blank"
                  rel="noreferrer"
                >
                  Create an API key <ExternalLink size={12} />
                </a>
              </div>
              <form className="setup-form setup-form-tight" onSubmit={handleApiKeySubmit}>
                <label className="setup-label" htmlFor="youtube-api-key">
                  YouTube Data API key
                </label>
                <input
                  id="youtube-api-key"
                  className="setup-input"
                  type="text"
                  value={apiKeyValue}
                  onChange={(event) => {
                    setApiKeyValue(event.target.value);
                    if (apiKeyError) setApiKeyError(null);
                  }}
                  placeholder="AIza…"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-invalid={apiKeyError ? true : undefined}
                />
                {apiKeyError ? (
                  <p className="setup-error" role="alert">
                    {apiKeyError}
                  </p>
                ) : null}
                <div className="setup-actions">
                  <button type="submit" className="btn btn-lime btn-sm">
                    <KeyRound size={14} />
                    Save API key
                  </button>
                  {apiKey ? (
                    <span className="setup-saved">
                      <Check size={14} />
                      Key saved in this browser
                    </span>
                  ) : null}
                </div>
                <p className="setup-env-note">
                  For your own deploy, set <code>VITE_YOUTUBE_API_KEY</code> when you build the
                  site. Leave the field empty and save to clear a key stored in this browser.
                </p>
              </form>
            </div>
          </div>
        </section>
      ) : authError ? (
        <section
          className="shortcuts-modal google-modal auth-notice"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="google-auth-title"
          data-modal="open"
        >
          <header className="modal-head">
            <div className="modal-title-wrap">
              <span className="modal-title-icon is-google">
                <GoogleMark className="gmark gmark-xl" />
              </span>
              <div>
                <p className="modal-kicker">Google sign-in</p>
                <h2 id="google-auth-title">{authError.title}</h2>
              </div>
            </div>
            <button
              ref={closeRef}
              type="button"
              className="modal-close"
              aria-label="Close Google sign-in notice"
              onClick={handleClose}
            >
              <X size={20} />
            </button>
          </header>
          <p className="modal-intro">{authError.message}</p>
          <div className="auth-actions">
            {authError.setup ? (
              <button type="button" className="btn btn-lime" onClick={openSetup}>
                <ExternalLink size={15} />
                Open Google setup
              </button>
            ) : null}
            <button
              type="button"
              className={authError.setup ? 'btn btn-ghost' : 'btn btn-lime'}
              onClick={handleClose}
            >
              {authError.setup ? 'Close' : 'Got it'}
            </button>
          </div>
          {authError.setup ? (
            <p className="auth-hint">
              Tip: the OAuth client must list <code>{origin}</code> under Authorized JavaScript
              origins.
            </p>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

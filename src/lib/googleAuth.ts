export const GIS_SRC = 'https://accounts.google.com/gsi/client';
export const GOOGLE_YOUTUBE_SCOPE = 'https://www.googleapis.com/auth/youtube.readonly';
/* Likes and comments need YouTube's write scope. MooTube asks for it only when you choose. */
export const GOOGLE_YOUTUBE_WRITE_SCOPE = 'https://www.googleapis.com/auth/youtube.force-ssl';

export interface GoogleTokenResponse {
  access_token?: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
  error?: string;
  error_description?: string;
}

export interface GoogleTokenError {
  type?: string;
  message?: string;
}

interface TokenClient {
  requestAccessToken: () => void;
}

interface TokenClientConfig {
  client_id: string;
  scope: string;
  callback: (response: GoogleTokenResponse) => void;
  error_callback?: (error: GoogleTokenError) => void;
  include_granted_scopes?: boolean;
}

interface GoogleOAuth2Api {
  initTokenClient: (config: TokenClientConfig) => TokenClient;
  revoke: (token: string, callback?: () => void) => void;
}

interface GoogleGlobal {
  accounts?: { oauth2?: GoogleOAuth2Api };
}

declare global {
  interface Window {
    google?: GoogleGlobal;
  }
}

export type GoogleSignInErrorKind = 'cancelled' | 'blocked' | 'origin' | 'load' | 'other';

export class GoogleSignInError extends Error {
  readonly kind: GoogleSignInErrorKind;

  constructor(kind: GoogleSignInErrorKind, message: string) {
    super(message);
    this.name = 'GoogleSignInError';
    this.kind = kind;
  }
}

export function getGoogleOAuth2(): GoogleOAuth2Api | undefined {
  return window.google?.accounts?.oauth2;
}

export function mapGoogleSignInError(error: unknown): GoogleSignInError {
  if (error instanceof GoogleSignInError) return error;

  const type =
    error && typeof error === 'object' && 'type' in error
      ? String((error as GoogleTokenError).type ?? '')
      : '';

  if (type === 'popup_closed') {
    return new GoogleSignInError('cancelled', 'Google sign-in was cancelled.');
  }
  if (type === 'popup_failed_to_open') {
    return new GoogleSignInError(
      'blocked',
      'Your browser blocked the Google sign-in popup. Allow popups for this site, then try again.',
    );
  }
  if (/origin|client|idpiframe/i.test(type)) {
    return new GoogleSignInError(
      'origin',
      'Google rejected this Client ID or site origin. Check the Authorized JavaScript origins in your Google OAuth client, then try again.',
    );
  }
  if (type) {
    return new GoogleSignInError('other', `Google sign-in could not start (${type}). Try again.`);
  }
  if (error instanceof Error) {
    if (/load|fetch|took too long|not available/i.test(error.message)) {
      return new GoogleSignInError(
        'load',
        'Google sign-in could not load. Check your connection or content blocker, then try again.',
      );
    }
    return new GoogleSignInError('other', error.message);
  }
  return new GoogleSignInError('other', 'Google sign-in could not start. Try again.');
}

let gisPromise: Promise<GoogleOAuth2Api> | null = null;

export function loadGis(): Promise<GoogleOAuth2Api> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google sign-in needs a browser window.'));
  }
  const existingOauth = getGoogleOAuth2();
  if (existingOauth) return Promise.resolve(existingOauth);
  if (gisPromise) return gisPromise;

  gisPromise = new Promise<GoogleOAuth2Api>((resolve, reject) => {
    let done = false;
    let timer = 0;

    const finish = (error?: Error) => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      if (error) {
        gisPromise = null;
        reject(error);
        return;
      }
      const oauth2 = getGoogleOAuth2();
      if (oauth2) {
        resolve(oauth2);
      } else {
        gisPromise = null;
        reject(new Error('Google sign-in is not available.'));
      }
    };

    timer = window.setTimeout(() => {
      finish(new Error('Google sign-in took too long to load.'));
    }, 12_000);

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SRC}"]`);
    if (existing) {
      if (existing.dataset.loaded === 'true' || getGoogleOAuth2()) {
        finish();
        return;
      }
      existing.addEventListener('load', () => finish(), { once: true });
      existing.addEventListener(
        'error',
        () => finish(new Error('Google sign-in could not be loaded.')),
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.src = GIS_SRC;
    script.async = true;
    script.defer = true;
    script.addEventListener(
      'load',
      () => {
        script.dataset.loaded = 'true';
        finish();
      },
      { once: true },
    );
    script.addEventListener(
      'error',
      () => {
        script.remove();
        finish(new Error('Google sign-in could not be loaded.'));
      },
      { once: true },
    );
    document.head.appendChild(script);
  });

  return gisPromise;
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { getMyProfile, GoogleApiError, type GoogleProfile } from './googleApi';
import {
  getGoogleOAuth2,
  GOOGLE_YOUTUBE_SCOPE,
  GOOGLE_YOUTUBE_WRITE_SCOPE,
  GoogleSignInError,
  loadGis,
  mapGoogleSignInError,
  type GoogleTokenResponse,
} from './googleAuth';
import { notify } from './toast';

const CLIENT_ID_KEY = 'mootube.google.clientId.v1';
const API_KEY_STORAGE = 'mootube.google.apiKey.v1';
const SESSION_KEY = 'mootube.google.session.v1';
const ENV_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '').trim();
const ENV_API_KEY = (import.meta.env.VITE_YOUTUBE_API_KEY ?? '').trim();

interface StoredSession {
  token: string;
  expiresAt: number;
  profile: GoogleProfile;
  scope?: string;
}

export type GoogleStatus = 'signed-out' | 'connecting' | 'signed-in';

export interface AuthErrorInfo {
  title: string;
  message: string;
  setup: boolean;
}

interface GoogleContextValue {
  clientId: string;
  configured: boolean;
  status: GoogleStatus;
  profile: GoogleProfile | null;
  token: string | null;
  scope: string;
  hasWriteAccess: boolean;
  apiKey: string;
  setupOpen: boolean;
  authError: AuthErrorInfo | null;
  openSetup: () => void;
  closeSetup: () => void;
  clearAuthError: () => void;
  saveClientId: (raw: string) => string | null;
  saveApiKey: (raw: string) => string | null;
  signIn: () => Promise<boolean>;
  grantWriteAccess: () => Promise<boolean>;
  signOut: () => void;
  expireSession: () => void;
}

const GoogleContext = createContext<GoogleContextValue | null>(null);

function readStoredClientId(): string {
  if (typeof window === 'undefined') return ENV_CLIENT_ID;
  try {
    return window.localStorage.getItem(CLIENT_ID_KEY)?.trim() || ENV_CLIENT_ID;
  } catch {
    return ENV_CLIENT_ID;
  }
}

function readStoredApiKey(): string {
  if (typeof window === 'undefined') return ENV_API_KEY;
  try {
    return window.localStorage.getItem(API_KEY_STORAGE)?.trim() || ENV_API_KEY;
  } catch {
    return ENV_API_KEY;
  }
}

function readStoredSession(): StoredSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    const valid =
      typeof parsed.token === 'string' &&
      typeof parsed.expiresAt === 'number' &&
      parsed.expiresAt > Date.now() + 30_000 &&
      parsed.profile &&
      typeof parsed.profile.id === 'string' &&
      typeof parsed.profile.title === 'string';
    if (!valid) {
      window.sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return {
      token: parsed.token as string,
      expiresAt: parsed.expiresAt as number,
      scope: typeof parsed.scope === 'string' ? parsed.scope : undefined,
      profile: {
        id: parsed.profile!.id,
        title: parsed.profile!.title,
        avatar: typeof parsed.profile!.avatar === 'string' ? parsed.profile!.avatar : '',
        likesPlaylistId: parsed.profile!.likesPlaylistId,
        uploadsPlaylistId: parsed.profile!.uploadsPlaylistId,
      },
    };
  } catch {
    return null;
  }
}

function writeStoredSession(session: StoredSession) {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* The session still works in memory. */
  }
}

function clearStoredSession() {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* Nothing to clear. */
  }
}

function scopeIncludes(scope: string, wanted: string): boolean {
  return scope.split(/\s+/).filter(Boolean).includes(wanted);
}

async function requestScopeToken(
  oauth2: Awaited<ReturnType<typeof loadGis>>,
  clientId: string,
  scope: string,
): Promise<GoogleTokenResponse> {
  const response = await new Promise<GoogleTokenResponse>((resolve, reject) => {
    let settled = false;
    const finish = (action: () => void) => {
      if (settled) return;
      settled = true;
      action();
    };
    let client: ReturnType<typeof oauth2.initTokenClient>;
    try {
      client = oauth2.initTokenClient({
        client_id: clientId,
        scope,
        include_granted_scopes: true,
        callback: (result) => finish(() => resolve(result)),
        error_callback: (error) => finish(() => reject(error)),
      });
    } catch (error) {
      finish(() => reject(error));
      return;
    }
    try {
      client.requestAccessToken();
    } catch (error) {
      finish(() => reject(error));
    }
  });

  if (response.error || !response.access_token) {
    const detail = response.error_description || response.error || '';
    if (response.error === 'access_denied') {
      throw new GoogleSignInError('cancelled', 'Google sign-in was cancelled.');
    }
    if (/origin|redirect|client|invalid/i.test(detail)) {
      throw new GoogleSignInError(
        'origin',
        `Google rejected this sign-in request. Check that ${window.location.origin} is listed under Authorized JavaScript origins for this Client ID.`,
      );
    }
    throw new GoogleSignInError(
      'other',
      detail ? `Google sign-in failed: ${detail}` : 'Google did not return an access token.',
    );
  }

  return response;
}

export function GoogleProvider({ children }: { children: ReactNode }) {
  const [clientId, setClientId] = useState(readStoredClientId);
  const clientIdRef = useRef(clientId);
  clientIdRef.current = clientId;

  const [apiKey, setApiKey] = useState(readStoredApiKey);

  const [initialSession] = useState(readStoredSession);
  const [status, setStatus] = useState<GoogleStatus>(
    initialSession ? 'signed-in' : 'signed-out',
  );
  const [profile, setProfile] = useState<GoogleProfile | null>(
    initialSession?.profile ?? null,
  );
  const [token, setToken] = useState<string | null>(initialSession?.token ?? null);
  const tokenRef = useRef<string | null>(initialSession?.token ?? null);
  tokenRef.current = token;
  const [scope, setScope] = useState(initialSession?.scope ?? '');

  const [setupOpen, setSetupOpen] = useState(false);
  const [authError, setAuthError] = useState<AuthErrorInfo | null>(null);
  const pendingRef = useRef(false);

  useEffect(() => {
    if (!clientId) return;
    loadGis().catch(() => {
      /* A sign-in click will explain the problem. */
    });
  }, [clientId]);

  const saveClientId = useCallback((raw: string): string | null => {
    const value = raw.trim();
    if (!/^[0-9A-Za-z._-]+\.apps\.googleusercontent\.com$/.test(value)) {
      return 'That does not look like a Google OAuth Client ID. It usually ends with .apps.googleusercontent.com.';
    }
    try {
      window.localStorage.setItem(CLIENT_ID_KEY, value);
    } catch {
      /* The Client ID still works for this session. */
    }
    clientIdRef.current = value;
    setClientId(value);
    setAuthError(null);
    loadGis().catch(() => {});
    return null;
  }, []);

  const saveApiKey = useCallback((raw: string): string | null => {
    const value = raw.trim();
    if (!value) {
      try {
        window.localStorage.removeItem(API_KEY_STORAGE);
      } catch {
        /* Nothing to clear. */
      }
      setApiKey(ENV_API_KEY);
      return null;
    }
    if (!/^AIza[0-9A-Za-z_-]{16,}$/.test(value)) {
      return 'That does not look like a YouTube API key. It usually starts with AIza.';
    }
    try {
      window.localStorage.setItem(API_KEY_STORAGE, value);
    } catch {
      /* The key still works for this session. */
    }
    setApiKey(value);
    return null;
  }, []);

  const openSetup = useCallback(() => {
    setAuthError(null);
    setSetupOpen(true);
  }, []);

  const closeSetup = useCallback(() => setSetupOpen(false), []);
  const clearAuthError = useCallback(() => setAuthError(null), []);

  const signIn = useCallback(async (): Promise<boolean> => {
    const activeClientId = clientIdRef.current;
    if (!activeClientId) {
      setSetupOpen(true);
      return false;
    }
    if (pendingRef.current) return false;

    pendingRef.current = true;
    setStatus('connecting');
    setAuthError(null);

    try {
      const oauth2 = await loadGis();
      const response = await requestScopeToken(oauth2, activeClientId, GOOGLE_YOUTUBE_SCOPE);
      const nextProfile = await getMyProfile(response.access_token as string);
      const expiresAt = Date.now() + (response.expires_in ?? 3600) * 1000;
      const grantedScope = response.scope || GOOGLE_YOUTUBE_SCOPE;
      writeStoredSession({
        token: response.access_token as string,
        expiresAt,
        profile: nextProfile,
        scope: grantedScope,
      });
      tokenRef.current = response.access_token as string;
      setToken(response.access_token as string);
      setProfile(nextProfile);
      setScope(grantedScope);
      setStatus('signed-in');
      return true;
    } catch (error) {
      tokenRef.current = null;
      setToken(null);
      setProfile(null);
      setScope('');
      setStatus('signed-out');

      if (error instanceof GoogleApiError) {
        setAuthError({
          title:
            error.code === 'no_channel' ? 'No YouTube channel found' : 'YouTube data is not available yet',
          message: error.message,
          setup: error.code !== 'no_channel',
        });
        return false;
      }

      const signInError = mapGoogleSignInError(error);
      if (signInError.kind === 'cancelled') {
        notify('Google sign-in was cancelled.');
        return false;
      }
      if (signInError.kind === 'blocked') {
        setAuthError({ title: 'Popup blocked', message: signInError.message, setup: false });
        return false;
      }
      setAuthError({
        title:
          signInError.kind === 'origin'
            ? 'Google sign-in needs a setup check'
            : 'Google sign-in did not finish',
        message: signInError.message,
        setup: true,
      });
      return false;
    } finally {
      pendingRef.current = false;
    }
  }, []);

  /** Asks Google for YouTube's write scope, used only for likes and comments. */
  const grantWriteAccess = useCallback(async (): Promise<boolean> => {
    const activeClientId = clientIdRef.current;
    if (!activeClientId) {
      setSetupOpen(true);
      return false;
    }
    if (pendingRef.current) return false;

    const hadSession = Boolean(tokenRef.current);
    pendingRef.current = true;
    setStatus('connecting');
    setAuthError(null);

    try {
      const oauth2 = await loadGis();
      const response = await requestScopeToken(oauth2, activeClientId, GOOGLE_YOUTUBE_WRITE_SCOPE);
      const grantedScope = response.scope || GOOGLE_YOUTUBE_WRITE_SCOPE;
      if (!scopeIncludes(grantedScope, GOOGLE_YOUTUBE_WRITE_SCOPE)) {
        throw new GoogleSignInError(
          'other',
          'Google did not grant permission to like videos or post comments. Try again.',
        );
      }
      const nextProfile = await getMyProfile(response.access_token as string);
      const expiresAt = Date.now() + (response.expires_in ?? 3600) * 1000;
      writeStoredSession({
        token: response.access_token as string,
        expiresAt,
        profile: nextProfile,
        scope: grantedScope,
      });
      tokenRef.current = response.access_token as string;
      setToken(response.access_token as string);
      setProfile(nextProfile);
      setScope(grantedScope);
      setStatus('signed-in');
      notify('YouTube likes and comments are on');
      return true;
    } catch (error) {
      if (hadSession) setStatus('signed-in');
      else {
        tokenRef.current = null;
        setToken(null);
        setProfile(null);
        setScope('');
        setStatus('signed-out');
      }

      if (error instanceof GoogleApiError) {
        if (hadSession) {
          notify(error.message);
        } else {
          setAuthError({
            title: 'YouTube actions are not available yet',
            message: error.message,
            setup: error.code !== 'no_channel',
          });
        }
        return false;
      }

      const signInError = mapGoogleSignInError(error);
      if (signInError.kind === 'cancelled') {
        notify('Google permission request was cancelled.');
        return false;
      }
      if (hadSession) {
        notify(signInError.message);
      } else if (signInError.kind === 'blocked') {
        setAuthError({ title: 'Popup blocked', message: signInError.message, setup: false });
      } else {
        setAuthError({
          title:
            signInError.kind === 'origin'
              ? 'Google sign-in needs a setup check'
              : 'YouTube likes and comments did not turn on',
          message: signInError.message,
          setup: true,
        });
      }
      return false;
    } finally {
      pendingRef.current = false;
    }
  }, []);

  const signOut = useCallback(() => {
    const currentToken = tokenRef.current;
    const oauth2 = getGoogleOAuth2();
    if (currentToken && oauth2) {
      try {
        oauth2.revoke(currentToken, () => {});
      } catch {
        /* Revoking is best effort. */
      }
    }
    clearStoredSession();
    tokenRef.current = null;
    setToken(null);
    setProfile(null);
    setScope('');
    setStatus('signed-out');
    notify('Signed out of Google');
  }, []);

  const expireSession = useCallback(() => {
    clearStoredSession();
    tokenRef.current = null;
    setToken(null);
    setProfile(null);
    setScope('');
    setStatus('signed-out');
    setAuthError({
      title: 'Google session ended',
      message:
        'Sign in again to import more playlists. Your imported playlists and watch progress are still in your library.',
      setup: false,
    });
  }, []);

  const hasWriteAccess = scopeIncludes(scope, GOOGLE_YOUTUBE_WRITE_SCOPE);

  const value = useMemo<GoogleContextValue>(
    () => ({
      clientId,
      configured: Boolean(clientId),
      status,
      profile,
      token,
      scope,
      hasWriteAccess,
      apiKey,
      setupOpen,
      authError,
      openSetup,
      closeSetup,
      clearAuthError,
      saveClientId,
      saveApiKey,
      signIn,
      grantWriteAccess,
      signOut,
      expireSession,
    }),
    [
      clientId,
      status,
      profile,
      token,
      scope,
      hasWriteAccess,
      apiKey,
      setupOpen,
      authError,
      openSetup,
      closeSetup,
      clearAuthError,
      saveClientId,
      saveApiKey,
      signIn,
      grantWriteAccess,
      signOut,
      expireSession,
    ],
  );

  return <GoogleContext.Provider value={value}>{children}</GoogleContext.Provider>;
}

export function useGoogle(): GoogleContextValue {
  const context = useContext(GoogleContext);
  if (!context) throw new Error('useGoogle must be used inside GoogleProvider.');
  return context;
}

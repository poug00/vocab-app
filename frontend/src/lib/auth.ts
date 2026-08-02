// Centralized session/token handling.
//
// The access token lives in localStorage (sent as a Bearer header by the axios
// client) and is mirrored into the `vocab_token` cookie purely so the Next.js
// middleware can guard routes on the server. Both are written/cleared together
// here so the two stores can never drift out of sync.

const ACCESS_KEY = 'token';
const REFRESH_KEY = 'refresh_token';
const COOKIE_NAME = 'vocab_token';

// Keep the cookie lifetime in step with the access-token lifetime (24h).
const COOKIE_MAX_AGE = 60 * 60 * 24;

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(REFRESH_KEY);
}

export function setSession(accessToken: string, refreshToken?: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACCESS_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);

  // SameSite=Lax (not Strict) so the cookie is still sent when the user arrives
  // via a top-level navigation, avoiding a spurious bounce to /login.
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE_NAME}=${accessToken}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
}

export function clearSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  document.cookie = `${COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}

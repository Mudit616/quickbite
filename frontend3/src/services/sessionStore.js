// src/services/sessionStore.js
//
// Single source of truth for the persisted auth session ({ user, token }).
// Deliberately separate from AuthContext so api.js can read the current
// token (to attach `Authorization: Bearer <token>` to every request)
// without importing React or creating a circular dependency with
// AuthContext itself.
//
// "Remember me" decides *where* the session is written: localStorage
// (survives closing the tab/browser) vs sessionStorage (cleared when the
// tab closes). Both are read on load so either can restore a session.
// This mirrors the storage strategy the previous mock AuthContext used,
// so existing "remember me" behavior is unchanged by the backend migration.

const SESSION_KEY = "quickbite:auth:session:v1";

function readJSON(storage, key) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJSON(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full/blocked — silently no-op, matches prior AuthContext behavior.
  }
}

/** Reads the persisted session ({ user, token }) from either storage, or null. */
export function loadSession() {
  return readJSON(window.localStorage, SESSION_KEY) ?? readJSON(window.sessionStorage, SESSION_KEY);
}

/**
 * Persists (or clears) the session. Always clears both storages first so
 * switching "remember me" between logins never leaves a stale copy
 * behind in the other storage.
 */
export function saveSession(session, rememberMe = false) {
  window.localStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
  if (!session) return;
  const target = rememberMe ? window.localStorage : window.sessionStorage;
  writeJSON(target, SESSION_KEY, session);
}

/** Removes the session from both storages. */
export function clearSession() {
  window.localStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
}

/** Convenience accessor used by api.js's request interceptor. */
export function getToken() {
  const session = loadSession();
  return session?.token ?? null;
}

/**
 * True if the current session lives in localStorage (i.e. was saved
 * with rememberMe: true) rather than sessionStorage. Lets callers
 * re-save a refreshed session under the same storage it was already in
 * without needing to know the storage key themselves.
 */
export function isRemembered() {
  return readJSON(window.localStorage, SESSION_KEY) != null;
}

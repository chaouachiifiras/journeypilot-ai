// A trip the user filled in before signing in. Login reloads the page (OAuth round trip,
// password sign-in), so the form is kept here and the planner generates it on return.
const KEY = "jp_pending_trip";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function savePendingTrip(payload: unknown) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ payload, savedAt: Date.now() }));
  } catch {
    // Storage unavailable: the user will simply have to fill the form again.
  }
}

/** Returns the pending trip if one was saved in the last 24 hours. */
export function readPendingTrip<T>(): T | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const { payload, savedAt } = JSON.parse(raw) as { payload: T; savedAt: number };
    if (Date.now() - savedAt > MAX_AGE_MS) {
      localStorage.removeItem(KEY);
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function clearPendingTrip() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

// A page to come back to after signing in, e.g. the guest trip the user is unlocking with a
// free account (Lovable 393ac9d). Same-origin paths only.
const RETURN_KEY = "jp_post_login_return";
const RETURN_MAX_AGE_MS = 60 * 60 * 1000;

export function setPostLoginReturn(path: string) {
  if (!path.startsWith("/") || path.startsWith("//")) return;
  try {
    localStorage.setItem(RETURN_KEY, JSON.stringify({ path, savedAt: Date.now() }));
  } catch {
    // ignore: the user lands on "My trips", where the trip is listed anyway.
  }
}

function readPostLoginReturn(): string | null {
  try {
    const raw = localStorage.getItem(RETURN_KEY);
    if (!raw) return null;
    const { path, savedAt } = JSON.parse(raw) as { path: string; savedAt: number };
    if (Date.now() - savedAt > RETURN_MAX_AGE_MS) {
      localStorage.removeItem(RETURN_KEY);
      return null;
    }
    return path;
  } catch {
    return null;
  }
}

export function clearPostLoginReturn() {
  try {
    localStorage.removeItem(RETURN_KEY);
  } catch {
    // ignore
  }
}

/**
 * Where to land after a sign-in: back to the planner when a trip is waiting to be generated,
 * else back to the page that asked for the sign-in (guest trip), else "My trips".
 */
export function postLoginPath() {
  if (readPendingTrip()) return "/planner";
  return readPostLoginReturn() ?? "/profile";
}

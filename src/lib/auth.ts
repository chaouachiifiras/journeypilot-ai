import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { setAuthRemember } from "@/integrations/supabase/rememberableStorage";
import { clearPostLoginReturn, postLoginPath, readPendingTrip } from "@/lib/pending-trip";

const hasPendingTrip = () => readPendingTrip() !== null;

// GoTrue's redirect allow-list only accepts HTTPS URLs on this app's own
// domain, not a custom scheme — /auth-callback is a bounce page that hands
// the result off to com.journeypilot.ai://auth-callback (see routes/auth-callback.tsx).
const NATIVE_REDIRECT = "https://personal-trip-creator.lovable.app/auth-callback";

/** Signs up (or upgrades the current anonymous session) with email + password. */
export async function signUpWithPassword(email: string, password: string) {
  setAuthRemember(true);
  const { data: sessionData } = await supabase.auth.getSession();
  const anon = sessionData.session?.user.is_anonymous ?? false;

  const { data, error } = anon
    ? await supabase.auth.updateUser({ email, password })
    : await supabase.auth.signUp({ email, password });

  if (error) throw error;
  const needsEmailConfirmation = anon ? !data.user?.email_confirmed_at : !("session" in data && data.session);
  return { needsEmailConfirmation };
}

/** Logs into an existing account. Replaces the current (guest or other) session. */
export async function signInWithPassword(email: string, password: string, remember = true) {
  setAuthRemember(remember);
  // Read before signing in: the planner consumes the pending trip as soon as the session
  // flips to signed-in, so reading it afterwards races with that.
  const tripWaiting = hasPendingTrip();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  // The open planner generates the waiting trip in place; a reload would abort it.
  if (tripWaiting) return;
  window.location.assign(takePostLoginPath());
}

/** postLoginPath(), clearing the one-shot return path so later sign-ins land on "My trips". */
function takePostLoginPath() {
  const path = postLoginPath();
  clearPostLoginReturn();
  return path;
}

type OAuthProvider = "google" | "apple";

/** Starts the Google OAuth flow, upgrading the anonymous session in place when possible. */
export function signInWithGoogle() {
  return signInWithOAuthProvider("google");
}

/**
 * Starts the Sign in with Apple flow (same browser round trip as Google). Required on iOS
 * by App Store guideline 4.8 because the app offers Google sign-in; needs the Apple
 * provider enabled in Supabase (Services ID + key from the Apple Developer account).
 */
export function signInWithApple() {
  return signInWithOAuthProvider("apple");
}

async function signInWithOAuthProvider(provider: OAuthProvider) {
  setAuthRemember(true);
  const native = Capacitor.isNativePlatform();
  const { data: sessionData } = await supabase.auth.getSession();
  const anon = sessionData.session?.user.is_anonymous ?? false;
  const redirectTo = native ? NATIVE_REDIRECT : `${window.location.origin}${postLoginPath()}`;
  const options = { redirectTo, skipBrowserRedirect: native };

  let result = anon
    ? await supabase.auth.linkIdentity({ provider, options })
    : await supabase.auth.signInWithOAuth({ provider, options });

  // linkIdentity() upgrades the guest session in place, keeping its trips —
  // but it requires "Allow manual linking" enabled on the Supabase project,
  // which isn't always on. Both failure modes (identity already tied to a
  // real account, or manual linking disabled outright) fall back to a plain
  // sign-in, silently: guest trips just won't carry over in that case.
  const shouldFallBack =
    anon &&
    (result.error?.code === "identity_already_exists" ||
      result.error?.code === "manual_linking_disabled" ||
      /manual linking/i.test(result.error?.message ?? ""));

  if (shouldFallBack) {
    result = await supabase.auth.signInWithOAuth({ provider, options });
  }

  if (result.error) throw result.error;
  if (native && result.data.url) await Browser.open({ url: result.data.url });
  // On web, Supabase already navigated the page to the provider — nothing else to do.
}

/** Completes the native OAuth round trip once the app is reopened via the auth-callback deep link. */
export async function completeNativeOAuth(url: string) {
  const params = new URL(url).searchParams;
  const code = params.get("code");
  if (!code) {
    await Browser.close().catch(() => {});
    const err = params.get("error_description") ?? params.get("error");
    if (err) toast.error(err.replace(/\+/g, " "));
    return;
  }
  // Read before the exchange: it fires SIGNED_IN, and the planner then consumes the
  // pending trip and starts generating it — reloading to "My trips" would abort that.
  const tripWaiting = hasPendingTrip();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  await Browser.close().catch(() => {});
  if (error) {
    toast.error(error.message);
    return;
  }
  // The planner (or the root, which routes back to it) resumes the trip in place.
  if (tripWaiting) return;
  window.location.assign(takePostLoginPath());
}

export async function signOut() {
  await supabase.auth.signOut();
  window.location.assign("/");
}

// Permanently deletes the signed-in user and all their data (required by App Store guideline 5.1.1(v)).
export async function deleteAccount() {
  const { error } = await supabase.rpc("delete_my_account");
  if (error) throw error;
  // The server session no longer exists; only clear the local one.
  await supabase.auth.signOut({ scope: "local" });
  window.location.assign("/");
}

# Lovable prompt: first trip without an account (guest trip)

Goal: today guests fill the whole planner, then must sign in BEFORE anything is generated (~94% drop). Let them see their trip first, then ask for a free account to unlock the rest.

---

## Prompt to paste in Lovable

Let guests (anonymous Supabase sessions) generate their first trip without signing in, then ask them to create a free account to unlock the full trip. Keep everything else unchanged.

**1. Server: allow one guest trip (src/lib/trips.functions.ts, generateTripSkeleton)**
- Today anonymous sessions get "Unauthorized: sign in to create a trip." Replace that with:
  - an anonymous user may create a trip only if they have **0 trips** (count rows in `trips` for this user_id); otherwise keep throwing "Unauthorized: sign in to create a trip.";
  - an anti-abuse limit, because anonymous sessions are free to mint: at most **3 guest trips per IP address per 24 h** (read the client IP from the request headers, e.g. `x-forwarded-for` first value; store attempts in a small new table `guest_trip_attempts (id, ip_hash text, created_at)` with the IP **hashed** (sha256), RLS enabled with no client policies, rows older than 7 days can be deleted). Over the limit, throw "Unauthorized: sign in to create a trip." so the app falls back to the sign-in dialog;
  - guest trips are limited to **7 days maximum** (if `days > 7`, throw a clear error that the client shows as "Create a free account to plan trips longer than 7 days").
- Insert the guest trip with `access = 'guest'`. The column has a check constraint `trips_access_check` (only 'full' and 'preview'): add a migration that extends it to `('full', 'preview', 'guest')`.
- Do not count guest trips against the paid quota differently: when the guest later creates an account, the anonymous session is upgraded in place (same user_id), so this trip simply becomes their free first trip.

**2. Server: what a guest trip shows (same mechanism as `preview`)**
- When the trip's owner is still anonymous and `access = 'guest'`, return the trip exactly like a `preview` trip (days 1–2 complete, a sample of each list, the rest withheld and `locked: true`), plus a new flag `guest: true`.
- When the owner is no longer anonymous (signed up), treat `access = 'guest'` exactly like `access = 'full'` (whole trip, not locked). Also update the row to `access = 'full'` the first time a signed-in owner fetches it.
- Apply this in every server function that already handles `preview` locking (trip, skeleton, recommendations, activities, photo spots, budget…), so nothing premium leaks.

**3. Planner (src/routes/planner.tsx)**
- In `onSubmit`, when `isAnonymous` and the guest has no trip yet: call `submitTrip(payload)` directly (no sign-in dialog). Log `guest_trip_started`.
- If the server answers "Unauthorized: sign in to create a trip." (second guest trip, or IP limit), fall back to the current behaviour: `savePendingTrip(payload)`, log `login_prompt_shown`, open the AuthDialog.
- If days > 7 for a guest, open the AuthDialog with the message "Create a free account to plan trips longer than 7 days" (keep the pending trip so it is generated after sign-in, as today).

**4. Trip page (src/routes/trip.$id.tsx)**
- Remove the `AuthGate` for anonymous users who own the trip: enable the trip / skeleton queries when `ready` even if `isAnonymous` (RLS already restricts rows to the owner). Keep the AuthGate only when the fetch fails or returns nothing.
- When `guest: true`, show the locked sections with a **free sign-up** call to action instead of the paywall:
  - title: "Your trip is ready 🎉"
  - text: "Create a free account to unlock all days, the map, hotels and restaurants, and keep this trip."
  - button "Create my free account" → opens the existing AuthDialog (email / Google / Apple). Log `guest_signup_prompt_shown` and `guest_signup_clicked`.
- After sign-in (the page reloads), invalidate the trip queries so the full trip appears. Log `guest_trip_unlocked`.
- Booking buttons stay visible and free for guests.

**5. Translations**: add the new strings in all 6 locales (en, fr, ar, de, nl, zh) under a `guest` key, with RTL-safe layout for Arabic.

**6. Don't change**: the paywall and preview logic for signed-in users, RevenueCat, featured trips, the chat (stays sign-in only), the privacy policy text (guest sessions are already described).

Please don't create any test users in the production database.

---

## After Lovable

1. User clicks Publish in Lovable.
2. Mirror the diff into the local repo (get_diff), build Android 2.6, internal test (guest trip → sign up → full trip), then production.
3. iOS: include in the next iOS version after 1.3 is decided.
4. Watch in the DB: `trips.access = 'guest'` count, and how many guest owners become non-anonymous.

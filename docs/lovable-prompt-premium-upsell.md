# Lovable prompt: Premium upsell on the first (full) trip

Goal: almost nobody makes a 2nd trip, so almost nobody sees the paywall (5 people so far). Show Premium (and the free trial when the store offers one) on the trips people already have, without blocking anything.

---

## Prompt to paste in Lovable

Add a non-blocking Premium upsell card for signed-in users who are not subscribed. Don't change the paywall logic, the preview/guest locking, or RevenueCat.

**1. Server: premium status (src/lib/trips.functions.ts or a new src/lib/premium.functions.ts)**
- New server function `getPremiumStatus` (GET, `requireSupabaseAuth`) returning `{ premium: boolean }` for the caller, using the existing `hasActivePremiumEntitlement` / RevenueCat REST helper (same entitlement `journeypilot_ai_premium`).
- Anonymous callers always get `{ premium: false }` without calling RevenueCat.
- On RevenueCat errors return `{ premium: true }` (fail closed for the upsell: never pester a possibly paying user).

**2. Shared hook for the free trial (src/components/paywall/)**
- Extract from `PaywallDialog` the RevenueCat offerings lookup into a hook `useAnnualTrialDays()` returning the annual plan's free-trial length in days, or `null` (web, no offering, no trial, or not eligible). PaywallDialog keeps working exactly as today using it or its own code.

**3. New component `PremiumUpsellCard` (src/components/paywall/PremiumUpsellCard.tsx)**
- Props: `placement: "trip" | "profile"`, `onOpenPaywall: () => void`.
- Shows only when: user signed in (not anonymous) AND `getPremiumStatus` says `premium: false` AND not dismissed recently.
- Content (crown icon, warm gradient border like the booking card, rounded-2xl, shadow-soft):
  - title: "✨ Go Premium" 
  - text: "Unlimited trips, every day of every itinerary, all hidden gems and photo spots."
  - when `useAnnualTrialDays()` returns a number: a badge "{{days}}-day free trial" and the button "Try free for {{days}} days"; otherwise the button "See Premium".
  - a small text button "Not now" that hides the card for **7 days** (localStorage key per placement, wrapped in try/catch).
- Button opens the existing `PaywallDialog` (via `onOpenPaywall`).
- Log events with the existing analytics helper: `upsell_shown` (once per mount, with `placement`), `upsell_clicked`, `upsell_dismissed`.

**4. Where it appears**
- **Trip page (src/routes/trip.$id.tsx)**: only on trips that are **not locked** (full access). Place it at the **end of the Itinerary tab** (after the last day) and at the **end of the Overview tab**. Never on locked preview or guest trips (they already have their own unlock prompts).
- **Profile / My trips (src/routes/profile.tsx)**: at the top of the trips list, for signed-in non-premium users who have at least one trip.
- After a successful purchase (PaywallDialog `onSubscribed`), invalidate the premium status query so the card disappears.

**5. Translations** in all 6 locales (en, fr, ar, de, nl, zh) under a `upsell` key, RTL-safe for Arabic:
- en: title "✨ Go Premium", body "Unlimited trips, every day of every itinerary, all hidden gems and photo spots.", trial_badge "{{days}}-day free trial", cta_trial "Try free for {{days}} days", cta "See Premium", later "Not now".
- fr: "✨ Passez à Premium", "Voyages illimités, tous les jours de chaque itinéraire, toutes les pépites cachées et les spots photo.", "Essai gratuit de {{days}} jours", "Essayer gratuitement {{days}} jours", "Voir Premium", "Plus tard".

Please don't create any test users in the production database.

---

## After Lovable

1. User clicks Publish.
2. Mirror the client parts into the local repo (PremiumUpsellCard, hook, trip + profile placement, locales; `getPremiumStatus` is a server function called by name), build Android 2.7, internal test (non-premium account sees the card; "Not now" hides it; button opens the paywall with the trial), then production.
3. Measure: `upsell_shown` → `upsell_clicked` → purchase in Firebase/RevenueCat after a week.

# iOS 1.4: next submission (prepared while 1.3 waits for review)

**Do not submit while 1.3 is "Waiting for Review" / "In Review".** Submit 1.4 only after 1.3 is approved, as a normal update. If 1.3 is rejected, fix the issue first and decide then whether to resubmit as 1.4.

Build: Codemagic workflow "iOS → TestFlight" on the commit that sets MARKETING_VERSION 1.4.

## What 1.4 adds over 1.3 (all already live on Android 2.6 to 2.8)

- **First trip without an account (guest trip):** a visitor can fill in the planner and generate one complete trip with no sign-up. A card then offers to create a free account to keep it. Signing in keeps the trip.
- **Premium card:** on full trips and in "My trips", a card presents JourneyPilot AI Premium and opens the subscription screen (In-App Purchase).
- **Re-engagement reminders (local notifications):** after the first ready trip, the app asks once for the notification permission. Then, if the user does not open the app:
  - D+1 at 19:00 "Your trip is waiting ✈️", which opens the last trip;
  - D+3 at 19:00 "Where to next? 🌍", which opens the planner.
  Every app open pushes both reminders back, so active users get none. All of this is local, with no server push and no tracking.

## Before submitting

1. **TestFlight test on the iPhone:**
   - Delete the app and reinstall it from TestFlight, so the app starts as a new user.
   - Generate a trip **without signing in**: the trip is complete, and the "create a free account" card appears.
   - Sign in: the trip stays in "My trips".
   - On the first ready trip, iOS asks for notifications. Tap Allow.
   - Premium card: it opens the paywall (sandbox).
   - Reminders: close the app, then set the iPhone date to tomorrow at 19:01 (Réglages → Général → Date et heure). The notification appears. Tapping it opens the trip. Then set the date back to automatic.
   - Everything from 1.3 still works: trending trips, booking links, preview trips, Calendar, sharing and offline use.
2. **Screenshots (optional):** the planner with no account, and the Premium card.

## App Review Information → Notes

Hello,

JourneyPilot AI is an original AI travel planner and my only app. This build has no hidden gestures, panels or features. Everything is listed below. Version 1.4 adds:

- A first trip without an account: you can generate one complete trip without signing up. Creating a free account (email or Sign in with Apple) keeps it.
- A card presenting JourneyPilot AI Premium (auto-renewable subscription, In-App Purchase) on full trips and in "My trips".
- Optional local reminders. After the first trip, the app asks for notification permission once. If granted, it schedules two local notifications at 19:00, one and three days later, linking back to the trip and the planner. Opening the app reschedules them, so they only reach inactive users. They are local only, with no remote push and no tracking.

How to test:
1. Open the app, tap "Plan my journey" and generate a trip without signing in. The trip is complete.
2. Allow notifications when asked.
3. Sign in with the demo account (in the sign-in fields) or Sign in with Apple. The trip stays in "My trips".
4. Open the Premium card: the subscription screen opens (sandbox purchase).

Best regards,
Firas Chaouachi

## "What's New in This Version"

**English**
New in 1.4:
• Plan your first trip for free, no account needed
• Gentle reminders so you never forget the trip you planned
• Discover JourneyPilot AI Premium for unlimited full trips
• Small improvements

**Français**
Nouveau dans la 1.4 :
• Planifiez votre premier voyage gratuitement, sans compte
• De petits rappels pour ne pas oublier le voyage que vous avez préparé
• Découvrez JourneyPilot AI Premium pour des voyages complets illimités
• Petites améliorations

**العربية**
الجديد في الإصدار 1.4:
• خطّط لرحلتك الأولى مجاناً ومن دون حساب
• تذكيرات لطيفة حتى لا تنسى الرحلة التي خطّطت لها
• اكتشف JourneyPilot AI Premium لرحلات كاملة بلا حدود
• تحسينات صغيرة

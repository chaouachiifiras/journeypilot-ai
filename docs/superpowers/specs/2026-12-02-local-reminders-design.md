# Local re-engagement reminders (Android 2.8) — design

Approved by the user on 2026-12-02.

## Intent
Bring inactive users back into the app after their first trip. More returns mean more views of their trips and of the Premium upsell card (2.7), so more subscriptions. No Lovable credits: everything happens on the device.

## Goals
- Two reminders, at 19:00 device time:
  - **J+1:** "Your itinerary for {city} is waiting ✈️". Tapping it opens `/trip/{id}`. Guests land on the free sign-up CTA there.
  - **J+3:** "Where to next? Plan your next trip in 30 s". Tapping it opens `/planner`.
- **Inactivity only.** Each time the app opens or resumes, pending reminders are cancelled and rescheduled from that day. Someone who keeps coming back is never pinged. At most 2 reminders, then nothing until the next open.
- **Notification permission:** asked once, the first time a trip is shown as ready on a native device.
- **Language:** text in the user's current app language, in all 6 locales.
- **Firebase events:**
  - `notif_permission` with `{result: granted|denied}`;
  - `notif_opened` with `{kind: d1|d3}`.

## Non-goals
- No in-app on/off toggle; users turn notifications off in Android settings.
- No departure reminder.
- No "trip ready" notification.
- No server push.
- No iOS release now. The code stays platform-neutral, so iOS gets it in a later version.

## Anti-goals
- Never notify a user who is active.
- Never ask for permission on first launch, before the user has seen any value.
- Never more than 2 reminders per period of inactivity.

## Approaches
1. **@capacitor/local-notifications (chosen).** It's official, needs no server, and the same code works on iOS later.
2. **Server push (FCM).** It costs Lovable credits and needs a server. Not justified for reminders.
3. **Custom native Android code (WorkManager).** More work for the same result.

## Decided
- Time: 19:00.
- Reminders: J+1 and J+3.
- Tap targets: J+1 opens the trip, J+3 opens the planner.
- Version: Android **2.8 / versionCode 26**.
- The usual flow: internal test first, then production.

## Left to the builder
- Which trip "{city}" refers to: the most recently viewed ready trip, kept in localStorage.
- Notification ids, channel name and icon. Use the default app icon if no monochrome icon exists.
- Exact wording in each locale.

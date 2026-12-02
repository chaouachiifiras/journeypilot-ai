# Local re-engagement reminders — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Two local reminders, at J+1 and J+3, both at 19:00. They are rescheduled on every app open or resume, and the notification permission is asked when the first ready trip is shown.

**Architecture:** One module, `src/lib/reminders.ts`, holds all scheduling and permission logic. It wraps `@capacitor/local-notifications` and does nothing off native. It is wired in two places:
- the root, for app start, resume and notification taps;
- the trip page, for remembering the last viewed trip and asking the permission.

**Tech Stack:** Capacitor 8, `@capacitor/local-notifications` 8.x, react-i18next, Firebase `logEvent`.

**Spec:** `docs/superpowers/specs/2026-12-02-local-reminders-design.md`

## Global Constraints
- Reminders fire at 19:00 device time:
  - J+1 (`kind: "d1"`) opens `/trip/{id}`;
  - J+3 (`kind: "d3"`) opens `/planner`.
- Notification ids: 9101 for d1, 9103 for d3.
- No reminders are scheduled until the user has viewed at least one ready trip.
- The permission is asked at most once per install. The localStorage key `jp_notif_asked` records it.
- localStorage key `jp_last_trip` = `{id, city}`.
- Events:
  - `notif_permission` with `{result: "granted"|"denied"}`;
  - `notif_opened` with `{kind}`.
- Install with bun (24h release-age guard). Do not add exclusions.
- Android 2.8, versionCode 26. Change the version with sed, not PowerShell (BOM).

## Review Focus
- **Permission denied:** scheduling is skipped silently, without errors or retries.
- **Web or Lovable preview:** every function is a no-op.
- **App opened after 19:00:** the J+1 reminder still lands the next day at 19:00, about 24 h or less later, never the same evening.
- **Last trip deleted or unavailable:** tapping d1 opens `/trip/{id}`, which already handles missing trips. That's acceptable.
- **Language switched after scheduling:** the text is refreshed on the next resume, because rescheduling uses the current language.

(There is no unit-test framework in this repo. Verification is `tsc` plus the device test on the internal track.)

---

### Task 1: Reminder module and plugin

**Files:**
- Create: `src/lib/reminders.ts`
- Modify: `package.json` / `bun.lock`: `bun add @capacitor/local-notifications@^8`
- Modify: the 6 locales in `src/locales/*.json`, adding a `reminders` block with `d1_title`, `d1_body` (uses `{{city}}`), `d3_title` and `d3_body`.

**Interfaces (produces):**
- `rememberLastTrip(id: string, city: string): void` writes `jp_last_trip`.
- `askReminderPermissionOnce(): Promise<void>`
  - Native only. Does nothing if `jp_notif_asked` is set.
  - Otherwise sets it, calls `requestPermissions()`, logs `notif_permission`, and on grant calls `rescheduleReminders()`.
- `rescheduleReminders(): Promise<void>`
  - Native only. Requires `jp_last_trip` and granted permission (`checkPermissions().display === "granted"`).
  - Cancels 9101 and 9103, then schedules both at `nextAt19(daysAhead)`.
  - `extra: {kind, path}`, with path `/trip/{id}` or `/planner`.
  - Text comes from `i18n.t`.
- `nextAt19(daysAhead: number, now = new Date()): Date` returns the local date `now + daysAhead` days at 19:00:00.
- `onReminderTap(navigate: (path: string) => void): () => void`
  - Adds a `localNotificationActionPerformed` listener that logs `notif_opened` and calls `navigate(extra.path)`.
  - Returns a cleanup function.

- [ ] Install the plugin with bun, then run `bunx cap sync android`. Expected: the plugin is listed.
- [ ] Write the module and the locale strings.
- [ ] Run `bunx tsc --noEmit`. Expected: exit 0.
- [ ] Commit.

### Task 2: Wiring

**Files:**
- Modify: `src/routes/__root.tsx`, in the native `useEffect`:
  - call `rescheduleReminders()` on mount;
  - call it on `CapacitorApp.addListener("resume")`;
  - call `onReminderTap((p) => router.navigate({ to: p }))`.
- Modify: `src/routes/trip.$id.tsx`, in an effect that runs when the trip data `status === "ready"`:
  - call `rememberLastTrip(trip.id, trip.city)`;
  - then call `askReminderPermissionOnce()`.
- Modify: `android/app/build.gradle`: versionCode 26, versionName "2.8".

- [ ] Wire both files and bump the version.
- [ ] Run `bunx tsc --noEmit`. Expected: exit 0.
- [ ] Run `bun run build:mobile` and the release bundle build. Expected: the `.aab` is built.
- [ ] Commit and push.
- [ ] Upload to internal testing. The user tests it: the permission prompt appears after the first ready trip. To check the reminders quickly, temporarily set the phone clock forward, or trust the schedule.

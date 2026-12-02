// Local re-engagement reminders (Android 2.8): J+1 "your trip is waiting" and J+3 "where to
// next?", both at 19:00. Rescheduled on every app open/resume, so only inactive users get
// them (spec: docs/superpowers/specs/2026-12-02-local-reminders-design.md).
import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import i18n from "@/lib/i18n";
import { logEvent } from "@/lib/analytics";

const LAST_TRIP_KEY = "jp_last_trip";
const ASKED_KEY = "jp_notif_asked";
const ID_D1 = 9101;
const ID_D3 = 9103;
const HOUR = 19;

type ReminderKind = "d1" | "d3";
type LastTrip = { id: string; city: string };

const native = () => Capacitor.isNativePlatform();

/** Local date `now + daysAhead` days at 19:00:00. */
export function nextAt19(daysAhead: number, now = new Date()): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysAhead, HOUR, 0, 0, 0);
  return d;
}

export function rememberLastTrip(id: string, city: string): void {
  try {
    localStorage.setItem(LAST_TRIP_KEY, JSON.stringify({ id, city } satisfies LastTrip));
  } catch {
    /* storage unavailable */
  }
}

function readLastTrip(): LastTrip | null {
  try {
    const raw = localStorage.getItem(LAST_TRIP_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<LastTrip>;
    return typeof v.id === "string" && typeof v.city === "string" ? { id: v.id, city: v.city } : null;
  } catch {
    return null;
  }
}

/** Cancels pending reminders and schedules J+1 and J+3 from today. No-op off native, without a viewed trip or without permission. */
export async function rescheduleReminders(): Promise<void> {
  if (!native()) return;
  const trip = readLastTrip();
  if (!trip) return;
  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== "granted") return;
    await LocalNotifications.cancel({ notifications: [{ id: ID_D1 }, { id: ID_D3 }] });
    await LocalNotifications.schedule({
      notifications: [
        {
          id: ID_D1,
          title: i18n.t("reminders.d1_title"),
          body: i18n.t("reminders.d1_body", { city: trip.city }),
          schedule: { at: nextAt19(1), allowWhileIdle: true },
          extra: { kind: "d1" satisfies ReminderKind, path: `/trip/${trip.id}` },
        },
        {
          id: ID_D3,
          title: i18n.t("reminders.d3_title"),
          body: i18n.t("reminders.d3_body"),
          schedule: { at: nextAt19(3), allowWhileIdle: true },
          extra: { kind: "d3" satisfies ReminderKind, path: "/planner" },
        },
      ],
    });
  } catch {
    /* scheduling is best effort */
  }
}

/** Asks the notification permission once per install (first ready trip), then schedules. */
export async function askReminderPermissionOnce(): Promise<void> {
  if (!native()) return;
  try {
    if (localStorage.getItem(ASKED_KEY)) return;
    localStorage.setItem(ASKED_KEY, "1");
  } catch {
    return;
  }
  try {
    const res = await LocalNotifications.requestPermissions();
    const granted = res.display === "granted";
    logEvent("notif_permission", { result: granted ? "granted" : "denied" });
    if (granted) await rescheduleReminders();
  } catch {
    /* permission prompt unavailable */
  }
}

/** Routes a tapped reminder to its page. Returns a cleanup function. */
export function onReminderTap(navigate: (path: string) => void): () => void {
  if (!native()) return () => {};
  const sub = LocalNotifications.addListener("localNotificationActionPerformed", ({ notification }) => {
    const extra = (notification.extra ?? {}) as { kind?: string; path?: string };
    if (extra.kind) logEvent("notif_opened", { kind: extra.kind });
    if (extra.path) navigate(extra.path);
  });
  return () => {
    void sub.then((s) => s.remove());
  };
}

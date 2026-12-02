// "Not now" on the Premium upsell card hides it for 7 days, per placement. Mirror of Lovable 0098394.
export type UpsellPlacement = "trip" | "profile";

export const UPSELL_DISMISS_MS = 7 * 24 * 60 * 60 * 1000;

export function upsellDismissKey(placement: UpsellPlacement): string {
  return `jp_upsell_dismissed_${placement}`;
}

export function isUpsellDismissed(placement: UpsellPlacement, now = Date.now()): boolean {
  try {
    const raw = localStorage.getItem(upsellDismissKey(placement));
    if (!raw) return false;
    const until = Number(raw);
    if (!Number.isFinite(until) || now >= until) {
      localStorage.removeItem(upsellDismissKey(placement));
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function dismissUpsell(placement: UpsellPlacement, now = Date.now()): void {
  try {
    localStorage.setItem(upsellDismissKey(placement), String(now + UPSELL_DISMISS_MS));
  } catch {
    /* ignore storage failures */
  }
}

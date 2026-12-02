import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { freeTrialDays } from "./PaywallDialog";

/**
 * Free-trial length (days) of the annual plan for this user, from RevenueCat offerings, or
 * null on web, without an offering/trial, or when the store says the user isn't eligible.
 * Same lookup as PaywallDialog. Lovable 0098394 has an equivalent hook with the same name.
 */
export function useAnnualTrialDays(): number | null {
  const [days, setDays] = useState<number | null>(null);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let cancelled = false;
    import("@revenuecat/purchases-capacitor")
      .then(({ Purchases }) => Purchases.getOfferings())
      .then(({ current }) => {
        if (!cancelled) setDays(freeTrialDays(current?.annual?.product.introPrice ?? null));
      })
      .catch(() => {
        if (!cancelled) setDays(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return days;
}

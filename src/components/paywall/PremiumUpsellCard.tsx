import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Crown } from "lucide-react";
import { useAnonSession } from "@/lib/anon-session";
import { getPremiumStatus, PREMIUM_STATUS_QUERY_KEY } from "@/lib/premium.functions";
import { logEvent } from "@/lib/analytics";
import { useAnnualTrialDays } from "./useAnnualTrialDays";
import { dismissUpsell, isUpsellDismissed, type UpsellPlacement } from "./upsell-dismiss";

/**
 * Non-blocking "Go Premium" card for signed-in users who don't subscribe (Lovable 0098394):
 * shows the annual free trial when the store offers one, "Not now" hides it for 7 days.
 */
export function PremiumUpsellCard({
  placement,
  onOpenPaywall,
}: {
  placement: UpsellPlacement;
  onOpenPaywall: () => void;
}) {
  const { ready, isAnonymous } = useAnonSession();
  const { t } = useTranslation();
  const fetchPremiumStatus = useServerFn(getPremiumStatus);
  const trialDays = useAnnualTrialDays();
  const [dismissed, setDismissed] = useState(true);
  const loggedShownRef = useRef(false);

  useEffect(() => {
    setDismissed(isUpsellDismissed(placement));
  }, [placement]);

  const signedIn = ready && !isAnonymous;
  const { data } = useQuery({
    queryKey: PREMIUM_STATUS_QUERY_KEY,
    enabled: signedIn && !dismissed,
    staleTime: 5 * 60 * 1000,
    queryFn: () => fetchPremiumStatus(),
  });

  const visible = signedIn && !dismissed && data?.premium === false;

  useEffect(() => {
    if (visible && !loggedShownRef.current) {
      loggedShownRef.current = true;
      logEvent("upsell_shown", { placement });
    }
  }, [visible, placement]);

  if (!visible) return null;

  const handleClick = () => {
    logEvent("upsell_clicked", { placement });
    onOpenPaywall();
  };

  const handleDismiss = () => {
    dismissUpsell(placement);
    setDismissed(true);
    logEvent("upsell_dismissed", { placement });
  };

  return (
    <div className="upsell-border rounded-2xl p-[1.5px] shadow-soft">
      <div className="flex flex-col gap-4 rounded-[calc(var(--radius-2xl)-1.5px)] bg-card p-5 text-start sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-copper text-copper-foreground shadow-soft">
            <Crown className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg leading-snug text-foreground">{t("upsell.title")}</h3>
              {trialDays !== null && (
                <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-copper">
                  {t("upsell.trial_badge", { days: trialDays })}
                </span>
              )}
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">{t("upsell.body")}</p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
          <button
            type="button"
            onClick={handleClick}
            className="inline-flex items-center justify-center rounded-full bg-gradient-copper px-5 py-2.5 text-sm font-semibold text-copper-foreground shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift active:scale-95"
          >
            {trialDays !== null ? t("upsell.cta_trial", { days: trialDays }) : t("upsell.cta")}
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className="px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {t("upsell.later")}
          </button>
        </div>
      </div>
    </div>
  );
}

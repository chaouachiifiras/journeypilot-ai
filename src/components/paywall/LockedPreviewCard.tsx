import { createContext, useContext } from "react";
import { useTranslation } from "react-i18next";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * True inside a guest trip (created without an account, Lovable 393ac9d): every locked card
 * then invites a free sign-up instead of the paid subscription. The trip page provides it,
 * so the tabs (itinerary, hotels, activities, photo spots…) need no extra prop.
 */
export const GuestUnlockContext = createContext(false);

/**
 * Blurred placeholder card for locked preview sections. Tapping opens the paywall
 * (or the free sign-up on guest trips).
 * Mirrors the Lovable (web) component of the same name.
 */
export function LockedPreviewCard({
  title,
  label,
  actionLabel,
  onUnlock,
  className,
}: {
  /** Optional heading, e.g. "Your trip is ready" on guest trips. */
  title?: string;
  label: string;
  actionLabel?: string;
  onUnlock?: () => void;
  className?: string;
}) {
  const { t } = useTranslation();
  const guest = useContext(GuestUnlockContext);
  const heading = guest ? t("guest.cta_title") : title;
  const text = guest ? t("guest.cta_body") : label;
  const action = guest ? t("guest.cta_button") : actionLabel;

  return (
    <button
      type="button"
      onClick={onUnlock}
      className={cn(
        "group relative block w-full overflow-hidden rounded-2xl border border-border bg-card p-6 text-start shadow-soft transition-all hover:shadow-lift",
        className,
      )}
    >
      <div aria-hidden="true" className="pointer-events-none select-none space-y-3 opacity-45 blur-sm">
        <div className="h-3.5 w-24 rounded-full bg-secondary" />
        <div className="h-5 w-3/4 rounded-lg bg-secondary" />
        <div className="h-3.5 w-full rounded-lg bg-secondary" />
        <div className="h-3.5 w-2/3 rounded-lg bg-secondary" />
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-background/60 px-6 text-center backdrop-blur-[2px]">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-copper shadow-soft transition-transform group-hover:scale-105">
          <Lock className="h-4 w-4" />
        </span>
        {heading && <p className="max-w-sm font-display text-base font-medium text-foreground">{heading}</p>}
        <p className="max-w-sm text-sm font-semibold text-foreground">{text}</p>
        {action && (
          <span className="inline-flex items-center rounded-full bg-gradient-copper px-4 py-1.5 text-xs font-semibold shadow-soft">
            {action}
          </span>
        )}
      </div>
    </button>
  );
}

import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Blurred placeholder card for locked preview sections. Tapping opens the paywall.
 * Mirrors the Lovable (web) component of the same name.
 */
export function LockedPreviewCard({
  label,
  actionLabel,
  onUnlock,
  className,
}: {
  label: string;
  actionLabel?: string;
  onUnlock?: () => void;
  className?: string;
}) {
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
        <p className="max-w-sm text-sm font-semibold text-foreground">{label}</p>
        {actionLabel && (
          <span className="inline-flex items-center rounded-full bg-gradient-copper px-4 py-1.5 text-xs font-semibold shadow-soft">
            {actionLabel}
          </span>
        )}
      </div>
    </button>
  );
}

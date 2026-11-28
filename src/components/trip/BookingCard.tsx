import { useTranslation } from "react-i18next";
import { Plane, Car, Wifi, Ticket, ExternalLink, type LucideIcon } from "lucide-react";
import { flightsUrl, carRentalUrl, esimUrl, activitiesUrl } from "@/lib/affiliate-links";
import { openExternalUrl } from "@/lib/maps";
import { cn } from "@/lib/utils";

// Affiliate booking links (Travelpayouts). Mirror of Lovable c244dd9; always free, even in preview mode.

type BookingDestination = { city: string; country?: string };
type BookingItem = {
  key: "flights" | "car_rental" | "esim" | "activities";
  label: string;
  href: string;
  icon: LucideIcon;
  colorClass: string;
};

function useBookingItems(city: string, country?: string): BookingItem[] {
  const { t } = useTranslation();
  return [
    { key: "flights", label: t("booking.flights"), href: flightsUrl(city, country), icon: Plane, colorClass: "booking-flights" },
    { key: "car_rental", label: t("booking.car_rental"), href: carRentalUrl(), icon: Car, colorClass: "booking-car" },
    { key: "esim", label: t("booking.esim"), href: esimUrl(), icon: Wifi, colorClass: "booking-esim" },
    { key: "activities", label: t("booking.activities"), href: activitiesUrl(city), icon: Ticket, colorClass: "booking-activities" },
  ];
}

function BookingLink({ item, compact = false, className }: { item: BookingItem; compact?: boolean; className?: string }) {
  const Icon = item.icon;
  return (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => {
        event.preventDefault();
        openExternalUrl(item.href);
      }}
      className={cn(
        "booking-action group relative rounded-2xl font-semibold shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        item.colorClass,
        compact
          ? "flex min-w-40 flex-1 items-center gap-2.5 px-3 py-2.5 text-start text-xs sm:min-w-0"
          : "flex min-h-32 flex-col items-start justify-between gap-4 p-4 text-start text-sm",
        className,
      )}
    >
      <span className={cn("booking-icon flex shrink-0 items-center justify-center rounded-full", compact ? "h-8 w-8" : "h-11 w-11")}>
        <Icon className={compact ? "h-4 w-4" : "h-5 w-5"} aria-hidden="true" />
      </span>
      <span className={cn("min-w-0 leading-snug", compact && "flex-1")}>{item.label}</span>
      <ExternalLink
        className={cn(
          "booking-external h-3.5 w-3.5 shrink-0 rtl:-scale-x-100",
          compact ? "ms-auto" : "absolute end-3.5 top-3.5",
        )}
        aria-hidden="true"
      />
    </a>
  );
}

export function BookingCard({ city, country }: BookingDestination) {
  const { t } = useTranslation();
  const items = useBookingItems(city, country);

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
        <h3 className="font-display text-lg">{t("booking.title")}</h3>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {items.map((item) => <BookingLink key={item.key} item={item} />)}
        </div>
      </div>
      <p className="mt-2 px-1 text-xs text-muted-foreground">{t("booking.disclosure")}</p>
    </div>
  );
}

export function BookingStrip({ city, country }: BookingDestination) {
  const { t } = useTranslation();
  const items = useBookingItems(city, country);

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
      <h3 className="font-display text-base">{t("booking.title")}</h3>
      <div data-swipe-ignore className="mt-3 overflow-x-auto pb-1 scrollbar-none">
        <div className="flex gap-2.5">
          {items.map((item) => <BookingLink key={item.key} item={item} compact />)}
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{t("booking.disclosure")}</p>
    </div>
  );
}

export function SingleBookingBanner({ kind, city }: { kind: "car" | "activities"; city: string }) {
  const { t } = useTranslation();
  const items = useBookingItems(city);
  const item = items.find((candidate) => candidate.key === (kind === "car" ? "car_rental" : "activities"))!;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-soft">
        <span className="font-display text-base">{t("booking.title")}</span>
        <BookingLink item={item} compact className="w-full flex-none sm:w-auto sm:flex-none" />
      </div>
      <p className="mt-1.5 px-1 text-xs text-muted-foreground">{t("booking.disclosure")}</p>
    </div>
  );
}

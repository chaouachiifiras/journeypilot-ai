import { useTranslation } from "react-i18next";
import { Plane, Car, Wifi, Ticket, ExternalLink } from "lucide-react";
import { flightsUrl, carRentalUrl, esimUrl, activitiesUrl } from "@/lib/affiliate-links";
import { openExternalUrl } from "@/lib/maps";

/** Affiliate booking links (Travelpayouts). Mirror of Lovable 0aaafd0; always free, even in preview mode. */
export function BookingCard({ city, country }: { city: string; country?: string }) {
  const { t } = useTranslation();
  const items = [
    { key: "flights", label: t("booking.flights"), href: flightsUrl(city, country), icon: Plane },
    { key: "car_rental", label: t("booking.car_rental"), href: carRentalUrl(), icon: Car },
    { key: "esim", label: t("booking.esim"), href: esimUrl(), icon: Wifi },
    { key: "activities", label: t("booking.activities"), href: activitiesUrl(city), icon: Ticket },
  ] as const;

  return (
    <div>
      <div className="card p-5">
        <h3 className="font-display text-lg">{t("booking.title")}</h3>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {items.map(({ key, label, href, icon: Icon }) => (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.preventDefault();
                openExternalUrl(href);
              }}
              className="inline-flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/50 px-3.5 py-2.5 text-sm font-medium text-foreground transition hover:border-primary/40 hover:bg-secondary active:scale-95"
            >
              <span className="inline-flex min-w-0 items-center gap-2">
                <Icon className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate">{label}</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground rtl:-scale-x-100" />
            </a>
          ))}
        </div>
      </div>
      <p className="mt-2 px-1 text-xs text-muted-foreground">{t("booking.disclosure")}</p>
    </div>
  );
}

export function SingleBookingBanner({ kind, city }: { kind: "car" | "activities"; city: string }) {
  const { t } = useTranslation();
  const isCar = kind === "car";
  const href = isCar ? carRentalUrl() : activitiesUrl(city);
  const label = isCar ? t("booking.car_rental") : t("booking.activities");
  const Icon = isCar ? Car : Ticket;

  return (
    <div>
      <div className="card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <span className="font-display text-base">{t("booking.title")}</span>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.preventDefault();
            openExternalUrl(href);
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-secondary/50 px-3.5 py-2 text-sm font-medium text-foreground transition hover:border-primary/40 hover:bg-secondary active:scale-95"
        >
          <Icon className="h-4 w-4 shrink-0 text-primary" />
          <span>{label}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground rtl:-scale-x-100" />
        </a>
      </div>
      <p className="mt-1.5 px-1 text-xs text-muted-foreground">{t("booking.disclosure")}</p>
    </div>
  );
}

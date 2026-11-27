import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import { featuredListOptions, featuredDetailOptions, featuredPhotosOptions } from "@/lib/featured.queries";
import { FEATURED_TRIPS, featuredLanguage, featuredTrip, localizedFeaturedTrip } from "@/lib/featured-trips";
import { FeaturedCover } from "./FeaturedCover";

/**
 * "Trending trips": 4 ready-made sample trips anyone can open, without an account.
 * Mirrors the Lovable component; uses useQuery (not suspense) so the home page
 * renders at once in the native app and the covers fill in when loaded.
 */
export function TrendingTrips() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const { data } = useQuery(featuredListOptions(i18n.language));
  const trips = data ?? FEATURED_TRIPS.map((trip) => ({ ...trip, cover: null }));
  // Start loading the trip and its stored photo list as soon as a card is touched.
  const warm = (slug: string) => {
    void queryClient.prefetchQuery(featuredDetailOptions(slug, i18n.language));
    void queryClient.prefetchQuery(featuredPhotosOptions(slug, i18n.language));
  };
  return (
    <section className="container-page max-w-6xl py-10 md:py-14">
      <h2 className="font-display text-3xl md:text-4xl">{t("featured.title")}</h2>
      <p className="mt-2 text-sm text-muted-foreground md:text-base">{t("featured.subtitle")}</p>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        {trips.map((trip) => {
          const destination = localizedFeaturedTrip(featuredTrip(trip.slug), i18n.language);
          return (
            <Link
              key={trip.slug}
              to="/featured/$slug"
              params={{ slug: trip.slug }}
              search={{ language: featuredLanguage(i18n.language) }}
              preload={false}
              onPointerDown={() => warm(trip.slug)}
              onMouseEnter={() => warm(trip.slug)}
              className="card card-hover group min-w-0 overflow-hidden"
            >
              <FeaturedCover cover={trip.cover} city={destination.city} />
              <div className="p-3 md:p-4">
                <h3 className="break-words font-display text-xl md:text-2xl">{destination.city}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{destination.country}</p>
                <div className="mt-3 flex flex-wrap justify-between gap-1 text-xs md:text-sm">
                  <span>{t("trip.days_count", { count: trip.days })}</span>
                  <span className="font-semibold text-primary">{trip.budget} {trip.currency}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      <div className="mt-6 flex justify-center">
        <Link to="/planner" className="btn btn-primary btn-lg">
          {t("featured.cta_own")} <ArrowRight className="rtl:rotate-180" />
        </Link>
      </div>
    </section>
  );
}

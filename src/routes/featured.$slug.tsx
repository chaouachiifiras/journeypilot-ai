import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, AlertCircle } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { FeaturedTripContent, FEATURED_TABS, type FeaturedTab, type FeaturedPlan } from "@/components/featured/FeaturedTripContent";
import { featuredTrip, localizedFeaturedTrip, FEATURED_TRIPS } from "@/lib/featured-trips";
import { featuredDetailOptions } from "@/lib/featured.queries";
import { cn } from "@/lib/utils";

/**
 * Public sample trip ("Voyages tendance"), readable in full without an account.
 * Mirrors the Lovable route (commit 5da30ad), adapted to the app: plain queries instead of
 * suspense/SSR, and the "Make this trip mine" bar sits above the mobile tab bar.
 */
export const Route = createFileRoute("/featured/$slug")({
  validateSearch: (search: Record<string, unknown>): { language?: string; tab?: string } => ({
    ...(typeof search["language"] === "string" ? { language: search["language"] } : {}),
    ...(typeof search["tab"] === "string" ? { tab: search["tab"] } : {}),
  }),
  beforeLoad: ({ params }) => {
    if (!FEATURED_TRIPS.some((trip) => trip.slug === params.slug)) throw notFound();
  },
  component: FeaturedPage,
});

function Preparing() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg px-6 py-20 text-center" role="status">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        className="mx-auto h-16 w-16 rounded-full border-2 border-copper border-t-transparent"
      />
      <p className="mt-6 font-display text-2xl">{t("featured.preparing")}</p>
      <p className="mt-2 text-sm text-muted-foreground">{t("trip.weaving")}</p>
    </div>
  );
}

function FeaturedPage() {
  const { slug } = Route.useParams();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/featured/$slug" });
  const { t, i18n } = useTranslation();
  const destination = localizedFeaturedTrip(featuredTrip(slug), i18n.language);
  const { data: trip, isLoading, isError, refetch } = useQuery(featuredDetailOptions(slug, search.language ?? i18n.language));
  const tab: FeaturedTab = FEATURED_TABS.find((key) => key === search.tab) ?? "overview";

  return (
    <div className="min-h-screen pb-[calc(var(--tabbar-h)+var(--inset-bottom)+6rem)] md:pb-28">
      <AppHeader />
      <main className="container-page max-w-5xl py-8 md:py-10">
        <Link to="/" className="btn btn-ghost btn-sm mb-6">
          <ArrowLeft className="rtl:rotate-180" /> {t("nav.home")}
        </Link>
        <header>
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="font-display text-4xl md:text-6xl">{destination.city}</h1>
            <span className="text-lg text-muted-foreground">· {destination.country}</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <span>{t("trip.days_count", { count: destination.days })}</span>
            <span className="font-semibold text-primary">{destination.budget} {destination.currency}</span>
          </div>
        </header>

        {isLoading && <Preparing />}
        {isError && (
          <div className="mx-auto max-w-lg py-16 text-center" role="alert">
            <AlertCircle className="mx-auto h-8 w-8 text-copper" />
            <p className="mt-4">{t("planner.errors.generate_failed")}</p>
            <button type="button" className="btn btn-primary mt-5" onClick={() => void refetch()}>
              {t("retry.button")}
            </button>
          </div>
        )}
        {trip && (
          <>
            <div data-swipe-ignore className="mt-8 overflow-x-auto border-b border-border scrollbar-none">
              <div className="flex min-w-max gap-1" role="tablist">
                {FEATURED_TABS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={tab === key}
                    className={cn(
                      "h-12 border-b-2 px-4 text-sm font-semibold whitespace-nowrap transition-colors",
                      tab === key ? "border-primary text-primary" : "border-transparent text-muted-foreground",
                    )}
                    onClick={() => void navigate({ search: (previous) => ({ ...previous, tab: key }), replace: true })}
                  >
                    {t(`trip.${key}`)}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-8" role="tabpanel">
              <FeaturedTripContent
                plan={trip.plan as FeaturedPlan}
                tab={tab}
                currency={trip.currency}
                budget={Number(trip.budget)}
                days={trip.days}
              />
            </div>
          </>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-[calc(var(--tabbar-h)+var(--inset-bottom))] z-30 border-t border-border bg-background/95 px-4 py-3 backdrop-blur md:bottom-0">
        <div className="mx-auto max-w-5xl">
          <Link
            to="/planner"
            search={{ country: destination.country, country_code: destination.country_code, city: destination.city }}
            className="btn btn-primary btn-lg w-full"
          >
            {t("featured.adapt")} <ArrowRight className="rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </div>
  );
}

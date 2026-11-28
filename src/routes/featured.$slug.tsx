import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import {
  ArrowLeft, ArrowRight, AlertCircle, Bed, Bus, Camera, CloudSun, Compass, Gem, ShieldCheck, Sparkles,
  UtensilsCrossed, Wallet, CalendarDays,
} from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { FeaturedPlaceCard, type StoredPhoto } from "@/components/featured/FeaturedPlaceCard";
import { BookingCard, BookingStrip, SingleBookingBanner } from "@/components/trip/BookingCard";
import {
  TABS, EASE, ItineraryTab, MapTab, BudgetBreakdown, TipList, SectionTitle, EmptyState, Composing,
  type Plan,
} from "@/routes/trip.$id";
import type { PlacePhotoLite } from "@/lib/place-photos.functions";
import { featuredTrip, localizedFeaturedTrip, FEATURED_TRIPS } from "@/lib/featured-trips";
import { featuredDetailOptions, featuredPhotosOptions } from "@/lib/featured.queries";
import { cn } from "@/lib/utils";

type TabKey = (typeof TABS)[number]["key"];

/**
 * Public sample trip ("Voyages tendance"), readable in full without an account.
 * Same tabs, order and components as a generated trip (/trip/$id), opening on the
 * itinerary. Every photo comes from the featured-photos bucket (stored once on the
 * server), so viewing a sample trip never calls Google.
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

function FeaturedPage() {
  const { slug } = Route.useParams();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/featured/$slug" });
  const { t, i18n } = useTranslation();
  const language = search.language ?? i18n.language;
  const destination = localizedFeaturedTrip(featuredTrip(slug), i18n.language);
  const { data: trip, isLoading, isError, refetch } = useQuery(featuredDetailOptions(slug, language));
  // Fetched in parallel with the trip (not after it): the stored photo list is independent.
  const { data: photoData } = useQuery(featuredPhotosOptions(slug, language));
  const tab: TabKey = TABS.find((tb) => tb.key === search.tab)?.key ?? "itinerary";

  const stored: Record<string, StoredPhoto> = photoData?.photos ?? {};
  // The itinerary component takes the trip page's photo shape.
  const itineraryPhotos = useMemo(() => {
    const out: Record<string, PlacePhotoLite> = {};
    for (const [name, p] of Object.entries(stored)) out[name] = { url: p.url, source: "google", credit: p.credit ?? undefined };
    return out;
  }, [stored]);

  const plan = (trip?.plan ?? null) as Plan | null;
  const photoOf = (name?: string) => (name ? stored[name] ?? null : null);
  const selectTab = (key: TabKey) => void navigate({ search: (prev) => ({ ...prev, tab: key }), replace: true });

  return (
    <div className="min-h-screen pb-[calc(var(--tabbar-h)+var(--inset-bottom)+6rem)] md:pb-28">
      <AppHeader />

      <div className="container-page max-w-5xl pt-6">
        <Link to="/" className="btn btn-ghost btn-sm">
          <ArrowLeft className="rtl:rotate-180" /> {t("nav.home")}
        </Link>
        <header className="mt-4">
          <span className="eyebrow">{destination.country}</span>
          <h1 className="display-xl mt-1">{destination.city}</h1>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <span className="badge"><CalendarDays /> {t("trip.days_count", { count: destination.days })}</span>
            <span className="badge"><Wallet /> {destination.budget} {destination.currency}</span>
          </div>
        </header>
      </div>

      {isLoading && <Composing label={t("featured.preparing")} />}
      {isError && (
        <div className="container-page max-w-lg py-16 text-center" role="alert">
          <AlertCircle className="mx-auto h-8 w-8 text-copper" />
          <p className="mt-4">{t("planner.errors.generate_failed")}</p>
          <button type="button" className="btn btn-primary mt-5" onClick={() => void refetch()}>{t("retry.button")}</button>
        </div>
      )}

      {plan && trip && (
        <>
          {/* Same sticky tab strip as a generated trip */}
          <div className="sticky top-[calc(4rem+var(--inset-top))] z-30 mt-6 border-b border-border bg-background">
            <div data-swipe-ignore className="container-page max-w-5xl overflow-x-auto scrollbar-none">
              <div className="inline-flex min-w-max gap-2 py-3" role="tablist">
                {TABS.map((tb) => {
                  const active = tab === tb.key;
                  return (
                    <button
                      key={tb.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => selectTab(tb.key)}
                      className={cn(
                        "relative inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold whitespace-nowrap transition-colors active:scale-95",
                        active ? "border-primary bg-gradient-brand text-primary-foreground shadow-cta" : "border-border bg-card text-muted-foreground",
                      )}
                    >
                      <tb.icon className="h-4 w-4" />
                      {t(`trip.${tb.key}`)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="container-page max-w-5xl py-7 md:py-10">
            <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }}>
              {tab === "itinerary" && (
                <div className="space-y-8">
                  <BookingStrip city={destination.city} country={destination.country} />
                  <ItineraryTab plan={plan} currency={trip.currency} dayMeta={() => undefined} photos={itineraryPhotos} />
                </div>
              )}

              {tab === "photo" && (
                <Grid empty={!(plan.photo_spots ?? []).length} icon={Camera} title={t("trip.no_spots_match")}>
                  {(plan.photo_spots ?? []).map((s, i) => (
                    <FeaturedPlaceCard
                      key={i} index={i} name={s.name} city={destination.city} photo={photoOf(s.name)} icon={Camera}
                      eyebrow={s.style ? t(`trip.photo_modes.${s.style}`, { defaultValue: s.style }) : undefined}
                      text={s.tip}
                      chips={[s.best_time, s.duration, s.walking_distance, s.golden_hour ? t("trip.golden_hour") : null]}
                    />
                  ))}
                </Grid>
              )}

              {tab === "map" && <MapTab plan={plan} />}

              {tab === "hotels" && (
                <Grid empty={!(plan.hotels ?? []).length} icon={Bed} title={t("trip.hotels")}>
                  {(plan.hotels ?? []).map((h, i) => (
                    <FeaturedPlaceCard
                      key={i} index={i} name={h.name} city={destination.city} photo={photoOf(h.name)} icon={Bed}
                      eyebrow={h.area} text={h.why}
                      chips={[h.price_range, h.rating ? `★ ${h.rating}` : null]}
                    />
                  ))}
                </Grid>
              )}

              {tab === "restaurants" && (
                <Grid empty={!(plan.restaurants ?? []).length} icon={UtensilsCrossed} title={t("trip.restaurants")}>
                  {(plan.restaurants ?? []).map((r, i) => (
                    <FeaturedPlaceCard
                      key={i} index={i} name={r.name} city={destination.city} photo={photoOf(r.name)} icon={UtensilsCrossed}
                      eyebrow={r.cuisine} text={r.why}
                      chips={[r.price, r.must_try, r.crowd ? t(`trip.crowd.${r.crowd}`) : null]}
                    />
                  ))}
                </Grid>
              )}

              {tab === "activities" && (
                <div className="mb-5">
                  <SingleBookingBanner kind="activities" city={destination.city} />
                </div>
              )}
              {tab === "activities" && (
                <Grid empty={!(plan.activities ?? []).length} icon={Compass} title={t("trip.activities")}>
                  {(plan.activities ?? []).map((a, i) => (
                    <FeaturedPlaceCard
                      key={i} index={i} name={a.name} city={destination.city} photo={photoOf(a.name)} icon={Compass}
                      eyebrow={a.category} text={a.why}
                      chips={[a.duration ?? a.avg_duration, a.best_hour, typeof a.cost === "number" ? `${a.cost} ${trip.currency}` : null, a.crowd ? t(`trip.crowd.${a.crowd}`) : null]}
                    />
                  ))}
                </Grid>
              )}

              {tab === "gems" && (
                <Grid empty={!(plan.hidden_gems ?? []).length} icon={Gem} title={t("trip.no_gems_yet")}>
                  {(plan.hidden_gems ?? []).map((g, i) => (
                    <FeaturedPlaceCard
                      key={i} index={i} name={g.name} city={destination.city} photo={photoOf(g.name)} icon={Gem}
                      eyebrow={t("trip.hidden_gem_badge")} quote={g.story}
                      text={g.why_locals_love ? `${t("trip.locals_love")} · ${g.why_locals_love}` : undefined}
                      chips={[g.duration, g.price, g.crowd ? t(`trip.crowd.${g.crowd}`) : null]}
                    />
                  ))}
                </Grid>
              )}

              {tab === "budget" && (
                <div className="space-y-6">
                  <BookingStrip city={destination.city} country={destination.country} />
                  <BudgetBreakdown b={plan.budget_breakdown} full tripBudget={Number(trip.budget)} tripDays={trip.days} />
                </div>
              )}
              {tab === "transport" && (
                <div className="space-y-4">
                  <SingleBookingBanner kind="car" city={destination.city} />
                  <TipList items={plan.transport} icon={Bus} title={t("trip.transport")} />
                </div>
              )}
              {tab === "weather" && <TipList items={plan.weather} icon={CloudSun} title={t("trip.weather")} />}
              {tab === "safety" && <TipList items={plan.safety} icon={ShieldCheck} title={t("trip.safety")} />}

              {tab === "overview" && (
                <div className="grid gap-4 md:grid-cols-5 md:gap-5">
                  <div className="md:col-span-5">
                    <BookingCard city={destination.city} country={destination.country} />
                  </div>
                  <div className="card p-6 md:col-span-3 md:p-8">
                    <SectionTitle icon={Sparkles} title={t("trip.overview")} ai />
                    <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{plan.summary}</p>
                    {plan.best_time && (
                      <p className="mt-5 text-sm"><strong>{t("trip.best_time")} : </strong>{plan.best_time}</p>
                    )}
                  </div>
                  <div className="card p-6 md:col-span-2 md:p-8">
                    <SectionTitle icon={Wallet} title={t("trip.budget")} />
                    <BudgetBreakdown b={plan.budget_breakdown} tripBudget={Number(trip.budget)} tripDays={trip.days} />
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}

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

function Grid({ empty, icon, title, children }: { empty: boolean; icon: typeof Camera; title: string; children: React.ReactNode }) {
  if (empty) return <EmptyState icon={icon} title={title} />;
  return <div className="grid gap-4 md:grid-cols-2 md:gap-5">{children}</div>;
}

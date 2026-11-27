import { useTranslation } from "react-i18next";
import { Clock, Gem, Sunrise, Sun, Sunset, Moon, UtensilsCrossed, Bus, CloudSun, ShieldCheck } from "lucide-react";

// Mirrors the Lovable component (commit 5da30ad): read-only content of a sample trip.
export type FeaturedPlan = {
  summary?: string; best_time?: string;
  itinerary?: Array<{ day: number; title: string; tip?: string; morning?: Slot | string; lunch?: Slot | string; afternoon?: Slot | string; sunset?: Slot | string; dinner?: Slot | string; night?: Slot | string; evening?: Slot | string }>;
  hidden_gems?: Array<{ name: string; story?: string; duration?: string; difficulty?: string; crowd?: string; price?: string; why_locals_love?: string }>;
  transport?: string[]; weather?: string[]; safety?: string[];
  budget_breakdown?: { stay?: number; food?: number; transport?: number; activities?: number; other?: number; total?: number; currency?: string; emergency_reserve?: number; daily?: number; savings_tips?: string[] };
};
type Slot = { name?: string; desc?: string; duration?: string; cost?: number; travel_time?: string; difficulty?: string };
export const FEATURED_TABS = ["overview", "itinerary", "gems", "budget", "transport", "weather", "safety"] as const;
export type FeaturedTab = (typeof FEATURED_TABS)[number];
const SLOTS = ["morning", "lunch", "afternoon", "sunset", "dinner", "night"] as const;
const ICONS = { morning: Sunrise, lunch: UtensilsCrossed, afternoon: Sun, sunset: Sunset, dinner: UtensilsCrossed, night: Moon };

function Budget({ plan, currency, budget, days }: { plan: FeaturedPlan; currency: string; budget: number; days: number }) {
  const { t } = useTranslation();
  const b = plan.budget_breakdown;
  if (!b) return null;
  const total = b.total ?? 0;
  const unit = b.currency ?? currency;
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <p className="font-display text-4xl">{total} <span className="text-base text-muted-foreground">{unit}</span></p>
        <p className="mt-1 text-xs text-muted-foreground">{t("trip.estimated_total")}</p>
      </div>
      <dl className="grid grid-cols-3 gap-4 border-y border-border py-4 text-sm">
        <div><dt className="text-muted-foreground">{t("trip.remaining")}</dt><dd className="mt-1 font-medium">{Math.max(0, budget - total)} {unit}</dd></div>
        <div><dt className="text-muted-foreground">{t("trip.daily_budget")}</dt><dd className="mt-1 font-medium">{b.daily ?? Math.round(total / days)} {unit}</dd></div>
        <div><dt className="text-muted-foreground">{t("trip.emergency_reserve")}</dt><dd className="mt-1 font-medium">{b.emergency_reserve ?? Math.round(total * 0.1)} {unit}</dd></div>
      </dl>
      <dl className="divide-y divide-border">
        {(["stay", "food", "transport", "activities", "other"] as const).map((key) => (
          <div key={key} className="flex justify-between gap-4 py-3 text-sm"><dt>{t(`trip.budget_categories.${key}`)}</dt><dd>{b[key] ?? 0} {unit}</dd></div>
        ))}
      </dl>
      {!!b.savings_tips?.length && (
        <div>
          <h3 className="font-display text-xl">{t("trip.savings_tips")}</h3>
          <ul className="mt-3 space-y-3">
            {b.savings_tips.map((tip, i) => <li key={i} className="flex gap-3 text-sm leading-relaxed"><span className="text-copper">✦</span>{tip}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

export function FeaturedTripContent({ plan, tab, currency, budget, days }: { plan: FeaturedPlan; tab: FeaturedTab; currency: string; budget: number; days: number }) {
  const { t } = useTranslation();
  if (tab === "overview") {
    return (
      <div className="max-w-3xl">
        <h2 className="font-display text-2xl">{t("trip.overview")}</h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">{plan.summary}</p>
        {plan.best_time && <p className="mt-5 text-sm"><strong>{t("trip.best_time")}: </strong>{plan.best_time}</p>}
      </div>
    );
  }
  if (tab === "budget") return <Budget plan={plan} currency={currency} budget={budget} days={days} />;
  if (tab === "itinerary") {
    return (
      <div className="space-y-10">
        {plan.itinerary?.map((day) => (
          <section key={day.day}>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-emerald font-display text-lg">{day.day}</span>
              <h2 className="font-display text-2xl">{day.title}</h2>
            </div>
            <div className="ms-5 mt-6 space-y-5 border-s-2 border-border ps-6 md:ps-9">
              {SLOTS.map((key) => {
                const raw = day[key] ?? (key === "afternoon" ? day.evening : undefined);
                if (!raw) return null;
                const slot: Slot = typeof raw === "string" ? { desc: raw } : raw;
                const Icon = ICONS[key];
                return (
                  <article key={key} className="card p-4 md:p-5">
                    <div className="flex items-center gap-2 text-xs font-medium text-primary"><Icon className="h-4 w-4" />{t(`trip.slots.${key}`)}</div>
                    {slot.name && <h3 className="mt-2 font-display text-xl">{slot.name}</h3>}
                    {slot.desc && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{slot.desc}</p>}
                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                      {slot.duration && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{slot.duration}</span>}
                      {slot.cost !== undefined && <span>{slot.cost} {currency}</span>}
                      {slot.travel_time && <span>{slot.travel_time}</span>}
                      {slot.difficulty && <span>{slot.difficulty}</span>}
                    </div>
                  </article>
                );
              })}
            </div>
            {day.tip && <p className="ms-5 mt-4 rounded-lg bg-secondary px-4 py-3 text-sm">💡 {day.tip}</p>}
          </section>
        ))}
      </div>
    );
  }
  if (tab === "gems") {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {plan.hidden_gems?.map((gem, i) => (
          <article key={i} className="card p-6">
            <Gem className="mb-3 h-5 w-5 text-copper" />
            <h2 className="font-display text-2xl">{gem.name}</h2>
            {gem.story && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{gem.story}</p>}
            {gem.why_locals_love && <p className="mt-3 text-sm"><strong className="text-copper">{t("trip.locals_love")}: </strong>{gem.why_locals_love}</p>}
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
              {gem.duration && <span>{gem.duration}</span>}
              {gem.price && <span>{gem.price}</span>}
              {gem.difficulty && <span>{gem.difficulty}</span>}
              {gem.crowd && <span>{t(`trip.crowd.${gem.crowd}`, { defaultValue: gem.crowd })}</span>}
            </div>
          </article>
        ))}
      </div>
    );
  }
  const Icon = tab === "transport" ? Bus : tab === "weather" ? CloudSun : ShieldCheck;
  const items = plan[tab];
  return (
    <ul className="max-w-3xl space-y-4">
      {items?.map((tip, i) => (
        <li key={i} className="flex gap-3 border-b border-border pb-4"><Icon className="mt-1 h-5 w-5 shrink-0 text-primary" /><p className="text-sm leading-relaxed">{tip}</p></li>
      ))}
    </ul>
  );
}

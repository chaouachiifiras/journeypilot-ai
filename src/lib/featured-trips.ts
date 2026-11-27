// Mirrors the Lovable file of the same name (commit 5da30ad): the 4 public "trending" sample trips.
export const FEATURED_LANGUAGES = ["en", "fr", "ar"] as const;
export type FeaturedLanguage = (typeof FEATURED_LANGUAGES)[number];

export function featuredLanguage(language: string): FeaturedLanguage {
  const base = language.toLowerCase().split("-")[0];
  return base === "fr" || base === "ar" ? base : "en";
}

export const FEATURED_TRIPS = [
  { slug: "rome", city: "Rome", country: "Italy", country_code: "IT", days: 5, sort: 1 },
  { slug: "istanbul", city: "Istanbul", country: "Turkey", country_code: "TR", days: 5, sort: 2 },
  { slug: "marrakech", city: "Marrakech", country: "Morocco", country_code: "MA", days: 4, sort: 3 },
  { slug: "tokyo", city: "Tokyo", country: "Japan", country_code: "JP", days: 5, sort: 4 },
].map((trip) => ({
  ...trip, budget: 1500, currency: "EUR", travel_style: "standard" as const,
  companions: "couple" as const, interests: ["food", "photography", "history"],
  walking: "medium" as const, intensity: "balanced" as const,
}));

const NAMES: Record<string, Record<string, [string, string]>> = {
  fr: { rome: ["Rome", "Italie"], istanbul: ["Istanbul", "Turquie"], marrakech: ["Marrakech", "Maroc"], tokyo: ["Tokyo", "Japon"] },
  ar: { rome: ["روما", "إيطاليا"], istanbul: ["إسطنبول", "تركيا"], marrakech: ["مراكش", "المغرب"], tokyo: ["طوكيو", "اليابان"] },
  de: { rome: ["Rom", "Italien"], istanbul: ["Istanbul", "Türkei"], marrakech: ["Marrakesch", "Marokko"], tokyo: ["Tokio", "Japan"] },
  nl: { rome: ["Rome", "Italië"], istanbul: ["Istanbul", "Turkije"], marrakech: ["Marrakesh", "Marokko"], tokyo: ["Tokio", "Japan"] },
  zh: { rome: ["罗马", "意大利"], istanbul: ["伊斯坦布尔", "土耳其"], marrakech: ["马拉喀什", "摩洛哥"], tokyo: ["东京", "日本"] },
};

export function localizedFeaturedTrip(trip: (typeof FEATURED_TRIPS)[number], language: string) {
  const names = NAMES[language.split("-")[0] ?? "en"]?.[trip.slug];
  return { ...trip, city: names?.[0] ?? trip.city, country: names?.[1] ?? trip.country };
}

export function featuredTrip(slug: string) {
  const trip = FEATURED_TRIPS.find((item) => item.slug === slug);
  if (!trip) throw new Error("Unknown featured trip");
  return trip;
}

export const FEATURED_PENDING_TTL_MS = 3 * 60 * 1000;
export const FEATURED_POLL_TIMEOUT_MS = 90 * 1000;
export function hasFreshFeaturedClaim(row: { status: string; updated_at: string | null }, now = Date.now()) {
  return row.status === "pending" && row.updated_at !== null && now - Date.parse(row.updated_at) < FEATURED_PENDING_TTL_MS;
}

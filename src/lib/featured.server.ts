// Mirrors the Lovable server code (commit 5da30ad). Runs only on the Lovable server; kept here so
// the app's types match. Generation of the 4 public sample trips, cached in public.featured_trips.
import { createClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import { FEATURED_TRIPS, featuredTrip, featuredLanguage, localizedFeaturedTrip, hasFreshFeaturedClaim, FEATURED_POLL_TIMEOUT_MS } from "./featured-trips";
import { generatePlanJson } from "./trips.functions";
import { bestPhotoForSpot } from "./places/photospot.server";

type Row = Database["public"]["Tables"]["featured_trips"]["Row"];

function publicDatabase() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("Sample trips are temporarily unavailable");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
}

const coverKey = (city: string) => `featured-cover|${city.toLowerCase()}`;

async function coverPhoto(trip: (typeof FEATURED_TRIPS)[number]) {
  try {
    const { data } = await publicDatabase().from("place_photos").select("url,source,credit,credit_url,resolved_at").eq("place_key", coverKey(trip.city)).maybeSingle();
    if (data && Date.now() - Date.parse(data.resolved_at) < 25 * 24 * 60 * 60 * 1000) {
      return data.url ? { url: data.url, credit: data.credit, creditUrl: data.credit_url } : null;
    }
    const photo = await bestPhotoForSpot({ name: trip.city }, trip.city, trip.country, { preferExterior: true });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("place_photos").upsert({
      place_key: coverKey(trip.city), place_name: trip.city, city: trip.city,
      url: photo?.url ?? null, source: photo?.source ?? null, credit: photo?.credit ?? null,
      credit_url: photo?.creditUrl ?? null, resolved_at: new Date().toISOString(),
    });
    return photo ? { url: photo.url, credit: photo.credit ?? null, creditUrl: photo.creditUrl ?? null } : null;
  } catch {
    return null;
  }
}

export async function listPublicFeaturedTrips(language: string) {
  const lang = featuredLanguage(language);
  const { data, error } = await publicDatabase().from("featured_trips").select("slug,status").eq("language", lang);
  if (error) throw new Error("Sample trips are temporarily unavailable");
  return Promise.all(FEATURED_TRIPS.map(async (trip) => ({
    slug: trip.slug,
    city: localizedFeaturedTrip(trip, lang).city,
    country: localizedFeaturedTrip(trip, lang).country,
    country_code: trip.country_code, days: trip.days, budget: trip.budget,
    currency: trip.currency, sort: trip.sort,
    status: data?.find((row) => row.slug === trip.slug)?.status ?? "pending",
    cover: await coverPhoto(trip),
  })));
}

export async function getPublicFeaturedTrip(slug: string, language: string): Promise<Row> {
  const catalog = featuredTrip(slug);
  const lang = featuredLanguage(language);
  const db = publicDatabase();
  const read = async () => {
    const { data, error } = await db.from("featured_trips").select("*").eq("slug", slug).eq("language", lang).maybeSingle();
    if (error) throw new Error("Sample trips are temporarily unavailable");
    return data;
  };
  let row = await read();
  if (row?.status === "ready" && row.plan) return row;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const localized = localizedFeaturedTrip(catalog, lang);
  const claimTime = new Date().toISOString();
  let claimed = false;
  if (!row) {
    const { data, error } = await supabaseAdmin.from("featured_trips").insert({
      slug, language: lang, city: localized.city, country: localized.country,
      country_code: catalog.country_code, days: catalog.days, budget: catalog.budget,
      currency: catalog.currency, travel_style: catalog.travel_style, interests: catalog.interests,
      sort_order: catalog.sort, status: "pending", updated_at: claimTime,
    }).select("*").maybeSingle();
    if (error && error.code !== "23505") throw new Error("Could not prepare sample trip");
    if (data) { row = data; claimed = true; }
    else row = await read();
  }
  if (!claimed && row?.status === "ready" && row.plan) return row;
  if (!claimed && row && !hasFreshFeaturedClaim(row)) {
    let update = supabaseAdmin.from("featured_trips").update({ status: "pending", updated_at: claimTime }).eq("id", row.id).eq("status", row.status);
    update = row.updated_at === null ? update.is("updated_at", null) : update.eq("updated_at", row.updated_at);
    const { data, error } = await update.select("id").maybeSingle();
    if (error) throw new Error("Could not prepare sample trip");
    claimed = Boolean(data);
  }
  if (!claimed) {
    const deadline = Date.now() + FEATURED_POLL_TIMEOUT_MS;
    while (Date.now() < deadline) {
      row = await read();
      if (row?.status === "ready" && row.plan) return row;
      if (row?.status === "error") throw new Error("Sample preparation failed. Please try again.");
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    throw new Error("Sample is still preparing. Please try again shortly.");
  }
  try {
    const plan = await generatePlanJson({ ...catalog, language: lang });
    const { data, error } = await supabaseAdmin.from("featured_trips").update({
      plan: plan as Json, status: "ready", updated_at: new Date().toISOString(),
    }).eq("slug", slug).eq("language", lang).eq("updated_at", claimTime).select("*").maybeSingle();
    if (error) throw new Error("Could not save sample trip");
    if (!data) {
      const current = await read();
      if (current?.status === "ready" && current.plan) return current;
      throw new Error("Sample is still preparing. Please try again shortly.");
    }
    return data;
  } catch {
    await supabaseAdmin.from("featured_trips").update({ status: "error", updated_at: new Date().toISOString() }).eq("slug", slug).eq("language", lang).eq("updated_at", claimTime);
    console.error("[featured] generation failed", slug, lang);
    throw new Error("Sample preparation failed. Please try again.");
  }
}

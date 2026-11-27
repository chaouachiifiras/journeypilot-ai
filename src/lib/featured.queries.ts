import { queryOptions } from "@tanstack/react-query";
import { listFeaturedTrips, getFeaturedTrip } from "./featured.functions";
import { featuredLanguage } from "./featured-trips";

export const featuredListOptions = (language: string) => queryOptions({
  queryKey: ["featured-trips", featuredLanguage(language)],
  queryFn: () => listFeaturedTrips({ data: { language: featuredLanguage(language) } }),
  staleTime: 5 * 60 * 1000,
});

export const featuredDetailOptions = (slug: string, language: string) => queryOptions({
  queryKey: ["featured-trip", slug, featuredLanguage(language)],
  queryFn: () => getFeaturedTrip({ data: { slug, language: featuredLanguage(language) } }),
  staleTime: 5 * 60 * 1000,
  retry: false,
});

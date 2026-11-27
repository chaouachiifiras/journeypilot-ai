import { queryOptions } from "@tanstack/react-query";
import { listFeaturedTrips, getFeaturedTrip, getFeaturedPhotos } from "./featured.functions";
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

/** Stored photos; while the server is still saving them ("pending") re-ask every 10 s, 10 times max. */
export const featuredPhotosOptions = (slug: string, language: string) => queryOptions({
  queryKey: ["featured-photos", slug, featuredLanguage(language)],
  queryFn: () => getFeaturedPhotos({ data: { slug, language: featuredLanguage(language) } }),
  staleTime: 30 * 60 * 1000,
  refetchInterval: (q) =>
    q.state.data?.status === "pending" && q.state.dataUpdateCount < 10 ? 10_000 : false,
});

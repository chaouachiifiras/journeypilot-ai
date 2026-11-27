import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { featuredTrip } from "./featured-trips";

// Mirrors the Lovable server functions (commit 5da30ad); the app calls them by name.
export const listFeaturedTrips = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => z.object({ language: z.string() }).parse(raw))
  .handler(async ({ data }) => {
    const { listPublicFeaturedTrips } = await import("./featured.server");
    return listPublicFeaturedTrips(data.language);
  });

/** Stored photos of a sample trip (Supabase Storage bucket `featured-photos`), keyed by place name. */
export const getFeaturedPhotos = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => {
    const data = z.object({ slug: z.string(), language: z.string() }).parse(raw);
    featuredTrip(data.slug);
    return data;
  })
  .handler(async ({ data }): Promise<{ status: "ready" | "pending"; photos: Record<string, { url: string; credit: string | null }> }> => {
    // Implemented on the Lovable server; the app only calls it by name.
    void data;
    throw new Error("getFeaturedPhotos runs on the server");
  });

export const getFeaturedTrip = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => {
    const data = z.object({ slug: z.string(), language: z.string() }).parse(raw);
    featuredTrip(data.slug);
    return data;
  })
  .handler(async ({ data }) => {
    const { getPublicFeaturedTrip } = await import("./featured.server");
    return getPublicFeaturedTrip(data.slug, data.language);
  });

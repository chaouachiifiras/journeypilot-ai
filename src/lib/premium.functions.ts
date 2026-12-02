import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { resolvePremiumStatus } from "./premium.server";

// Mirror of Lovable 0098394 (the app calls the live server function by file + export name).

export const PREMIUM_STATUS_QUERY_KEY = ["premium-status"] as const;

export const getPremiumStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const isAnonymous = (context.claims as { is_anonymous?: unknown } | undefined)?.is_anonymous === true;
    return resolvePremiumStatus(context.userId, isAnonymous);
  });

import { hasActivePremiumEntitlement } from "./revenuecat.server";

/**
 * Resolves whether the caller holds an active Premium subscription for upsell gating.
 * Mirror of Lovable 0098394.
 * - Anonymous callers always get `{ premium: false }` without calling RevenueCat.
 * - RevenueCat errors return `{ premium: true }` (fail closed for upsells: never pester paying users).
 */
export async function resolvePremiumStatus(
  userId: string,
  isAnonymous: boolean,
): Promise<{ premium: boolean }> {
  if (isAnonymous) return { premium: false };
  try {
    const active = await hasActivePremiumEntitlement(userId);
    return { premium: active };
  } catch (err) {
    console.error("[premium] RevenueCat status check failed (failing closed for upsell)", err);
    return { premium: true };
  }
}

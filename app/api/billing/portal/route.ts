import { NextResponse } from "next/server";
import { dodoClient, dodoConfigured, siteUrl } from "@/lib/server/dodo";
import { getSubscriptionForUser } from "@/lib/server/data";
import { apiError, requireUserAndDb } from "@/lib/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Redirects the signed-in user to their Dodo Payments customer portal so they
 * can manage the subscription (cancel, update payment method, etc.).
 */
export async function GET() {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;
  if (!dodoConfigured()) {
    return apiError(
      503,
      "not_configured",
      "Payments aren't enabled on this deployment yet."
    );
  }

  const sub = await getSubscriptionForUser(auth.db, auth.userId);
  if (!sub?.dodo_customer_id) {
    return apiError(404, "not_found", "No subscription found for your account.");
  }

  try {
    const session = await dodoClient().customers.customerPortal.create(
      sub.dodo_customer_id,
      { return_url: `${siteUrl()}/pricing` }
    );
    if (!session.link) {
      return apiError(502, "portal_failed", "Couldn't open the billing portal.");
    }
    return NextResponse.redirect(session.link);
  } catch (err) {
    console.error("Dodo portal failed:", err);
    return apiError(502, "portal_failed", "Couldn't open the billing portal.");
  }
}
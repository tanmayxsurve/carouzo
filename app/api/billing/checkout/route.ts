import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { dodoClient, dodoConfigured, proProductId, siteUrl } from "@/lib/server/dodo";
import {
  getCustomerForUser,
  recordBillingSession,
  saveCustomerMapping,
} from "@/lib/server/data";
import { apiError, requireUserAndDb } from "@/lib/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Creates a Dodo Payments checkout session for the Pro subscription and
 * returns the hosted checkout URL. Only reachable when Clerk is configured
 * (requireUserAndDb refuses in anonymous mode).
 */
export async function POST() {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;
  if (!dodoConfigured()) {
    return apiError(
      503,
      "not_configured",
      "Payments aren't enabled on this deployment yet."
    );
  }

  const user = await currentUser();
  const email = user?.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress
    ?? user?.emailAddresses[0]?.emailAddress;
  if (!email) {
    return apiError(400, "bad_request", "Your account has no email address to bill.");
  }
  const name =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() ||
    email.split("@")[0] ||
    "Carouzo user";

  const client = dodoClient();
  try {
    // Reuse the existing Dodo customer for this user, or create one.
    let customerId = (await getCustomerForUser(auth.db, auth.userId))?.customerId ?? null;
    if (!customerId) {
      const customer = await client.customers.create({
        email,
        name,
        metadata: { carouzo_user_id: auth.userId },
      });
      customerId = customer.customer_id;
      await saveCustomerMapping(auth.db, {
        customerId,
        userId: auth.userId,
        email,
      });
    }

    const session = await client.checkoutSessions.create({
      product_cart: [{ product_id: proProductId(), quantity: 1 }],
      customer: { customer_id: customerId },
      metadata: { carouzo_user_id: auth.userId },
      return_url: `${siteUrl()}/pricing?paid=1`,
      cancel_url: `${siteUrl()}/pricing`,
      feature_flags: { allow_discount_code: false },
    });

    if (session.session_id) {
      await recordBillingSession(auth.db, {
        sessionId: session.session_id,
        userId: auth.userId,
        productId: proProductId(),
      });
    }
    if (!session.checkout_url) {
      return apiError(500, "checkout_failed", "Checkout didn't return a URL. Try again.");
    }
    return NextResponse.json({ url: session.checkout_url });
  } catch (err) {
    console.error("Dodo checkout failed:", err);
    return apiError(502, "checkout_failed", "Couldn't start checkout. Please try again.");
  }
}
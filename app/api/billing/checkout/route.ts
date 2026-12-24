import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import {
  PAID_PLANS,
  dodoClient,
  dodoConfigured,
  planProductId,
  siteUrl,
  topupPackFromId,
  topupProductId,
  type PaidPlan,
} from "@/lib/server/dodo";
import {
  getCustomerForUser,
  getUserPlan,
  recordBillingSession,
  saveCustomerMapping,
} from "@/lib/server/data";
import type { TopupPack } from "@/lib/plan";
import { apiError, readJsonBody, requireUserAndDb } from "@/lib/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Creates a Dodo Payments checkout session for a plan (monthly / yearly /
 * lifetime) or a one-time AI credit top-up pack and returns the hosted
 * checkout URL. Only reachable when Clerk is configured (requireUserAndDb
 * refuses in anonymous mode).
 */
export async function POST(req: Request) {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;
  if (!dodoConfigured()) {
    return apiError(
      503,
      "not_configured",
      "Payments aren't enabled on this deployment yet."
    );
  }

  const body = await readJsonBody(req, 10_000);
  if (!body.ok) return body.response;
  const payload = (body.data ?? {}) as { plan?: unknown; topup?: unknown };

  let plan: PaidPlan | null = null;
  let pack: TopupPack | null = null;
  let productId: string | undefined;

  if (typeof payload.topup === "string" && payload.topup !== "") {
    pack = topupPackFromId(payload.topup);
    if (!pack) return apiError(400, "bad_request", "Unknown top-up pack.");
    productId = topupProductId(pack.id);
    if (!productId) {
      return apiError(
        503,
        "not_configured",
        `The ${pack.name} top-up isn't configured yet.`
      );
    }
  } else if (
    typeof payload.plan === "string" &&
    PAID_PLANS.includes(payload.plan as PaidPlan)
  ) {
    plan = payload.plan as PaidPlan;
    productId = planProductId(plan);
    if (!productId) {
      return apiError(
        503,
        "not_configured",
        `The ${plan} plan isn't configured yet.`
      );
    }
  } else {
    return apiError(400, "bad_request", "Unknown plan.");
  }

  if (pack) {
    const current = await getUserPlan(auth.db, auth.userId);
    if (!current.subscriptionActive) {
      return apiError(
        403,
        "plan_required",
        "Top-up packs are only available on an active paid plan. Upgrade your plan to add extra credits."
      );
    }
  }

  if (plan) {
    const current = await getUserPlan(auth.db, auth.userId);
    if (current.subscriptionActive) {
      if (current.plan === "lifetime") {
        return apiError(
          409,
          "already_lifetime",
          "You're already on the Lifetime plan — everything is included."
        );
      }
      // Lifetime is an allowed upgrade from an active recurring plan (the
      // webhook cancels the old subscription). A second recurring plan would
      // create a duplicate Dodo subscription, so block it.
      if (plan !== "lifetime") {
        return apiError(
          409,
          "subscription_active",
          "You already have an active plan. Manage it from billing before choosing a different subscription."
        );
      }
    }
  }

  const user = await currentUser();
  const email =
    user?.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)
      ?.emailAddress ?? user?.emailAddresses[0]?.emailAddress;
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

    const metadata: Record<string, string> = pack
      ? {
          carouzo_user_id: auth.userId,
          carouzo_topup: pack.id,
          carouzo_credits: String(pack.credits),
        }
      : {
          carouzo_user_id: auth.userId,
          carouzo_plan: plan as string,
        };

    const session = await client.checkoutSessions.create({
      product_cart: [{ product_id: productId!, quantity: 1 }],
      customer: { customer_id: customerId },
      metadata,
      return_url: pack
        ? `${siteUrl()}/pricing?paid=1#topups`
        : `${siteUrl()}/pricing?paid=1`,
      cancel_url: `${siteUrl()}/pricing`,
      feature_flags: { allow_discount_code: false },
    });

    if (session.session_id) {
      await recordBillingSession(auth.db, {
        sessionId: session.session_id,
        userId: auth.userId,
        productId: productId!,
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

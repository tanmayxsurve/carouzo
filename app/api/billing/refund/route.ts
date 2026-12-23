import { NextResponse } from "next/server";
import {
  claimRefundEvent,
  markPurchaseRefunded,
} from "@/lib/server/data";
import { dodoClient, dodoConfigured } from "@/lib/server/dodo";
import {
  getRefundEligibility,
  revokePlanForRefund,
} from "@/lib/server/refunds";
import { apiError, requireUserAndDb } from "@/lib/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Self-service 7-day money-back refund for the signed-in user's current plan.
 * Eligible only within 7 days of the plan payment and with at most 10% of the
 * plan's monthly AI credits used since purchase. Top-up packs are
 * non-refundable. Refunds are issued through Dodo Payments (Merchant of
 * Record), the subscription is cancelled immediately, and the account returns
 * to Free.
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

  const eligibility = await getRefundEligibility(auth.db, auth.userId);

  if (!eligibility.eligible) {
    return apiError(
      409,
      eligibility.reason,
      eligibility.message
    );
  }
  if (!eligibility.paymentId || !eligibility.plan) {
    return apiError(409, "no_purchase", "No eligible purchase found to refund.");
  }

  try {
    const refund = await dodoClient().refunds.create({
      payment_id: eligibility.paymentId,
      reason: "7-day money-back guarantee",
    });
    if (refund.status === "failed") {
      return apiError(
        502,
        "refund_failed",
        "Dodo couldn't process the refund. Please try again or contact support."
      );
    }

    if (refund.status === "succeeded") {
      const claimed = await claimRefundEvent(auth.db, {
        refundId: refund.refund_id,
        paymentId: eligibility.paymentId,
        userId: auth.userId,
        kind: eligibility.plan,
      });
      if (claimed) {
        await revokePlanForRefund(
          auth.db,
          auth.userId,
          "7-day money-back refund"
        );
        await markPurchaseRefunded(
          auth.db,
          eligibility.paymentId,
          refund.refund_id,
          Date.now()
        );
      }
      console.log("Self-service plan refund issued", {
        userId: auth.userId,
        plan: eligibility.plan,
        paymentId: eligibility.paymentId,
        refundId: refund.refund_id,
      });
      return NextResponse.json({
        ok: true,
        status: refund.status,
        refundId: refund.refund_id,
        message:
          "Refund issued. Your plan was cancelled and your account is back on Free.",
      });
    }

    console.log("Self-service refund pending review", {
      userId: auth.userId,
      plan: eligibility.plan,
      paymentId: eligibility.paymentId,
      refundId: refund.refund_id,
      status: refund.status,
    });
    return NextResponse.json(
      {
        ok: true,
        pending: true,
        status: refund.status,
        refundId: refund.refund_id,
        message:
          "Refund submitted — your plan will be updated once Dodo completes it.",
      },
      { status: 202 }
    );
  } catch (err) {
    console.error("Self-service refund failed:", err);
    return apiError(
      502,
      "refund_failed",
      "Couldn't issue the refund. Please try again or contact support."
    );
  }
}

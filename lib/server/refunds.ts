import type { D1Database } from "@cloudflare/workers-types";
import {
  dodoClient,
  planFromProductId,
  topupPackFromProductId,
} from "./dodo";
import {
  clearLifetimeBalance,
  getSubscriptionForUser,
  markSubscriptionRefunded,
} from "./data";

/**
 * Cancels an active recurring Dodo subscription immediately and moves the
 * user's stored subscription to Free/refunded. Best effort on the Dodo call so
 * access is still revoked if Dodo is unreachable.
 */
export async function revokePlanForRefund(
  db: D1Database,
  userId: string,
  comment = "Refund issued"
): Promise<void> {
  const subscription = await getSubscriptionForUser(db, userId);
  if (
    subscription &&
    (subscription.plan === "monthly" || subscription.plan === "yearly") &&
    (subscription.status === "active" ||
      subscription.status === "past_due" ||
      subscription.status === "on_hold" ||
      subscription.status === "paused") &&
    subscription.dodo_subscription_id
  ) {
    try {
      await dodoClient().subscriptions.update(
        subscription.dodo_subscription_id,
        {
          status: "cancelled",
          cancel_at_next_billing_date: false,
          cancel_reason: "cancelled_by_merchant",
          cancellation_comment: comment,
        }
      );
    } catch (err) {
      console.error("Could not cancel subscription during refund", {
        userId,
        subscriptionId: subscription.dodo_subscription_id,
        err,
      });
    }
  }
  await markSubscriptionRefunded(db, userId);
  // A refunded Lifetime purchase should not retain its one-time credit pool.
  await clearLifetimeBalance(db, userId);
}

/**
 * Resolves what a refunded Dodo payment was for when no local purchase record
 * exists (e.g. legacy purchases or dashboard refunds).
 */
export async function resolveRefundedPayment(
  paymentId: string
): Promise<{
  userId: string | null;
  kind: string | null;
  credits: number;
} | null> {
  try {
    const payment = await dodoClient().payments.retrieve(paymentId);
    const metadata = payment.metadata as Record<string, unknown> | undefined;
    const userId =
      typeof metadata?.carouzo_user_id === "string"
        ? metadata.carouzo_user_id
        : null;
    const plan = metadata?.carouzo_plan;
    const topup =
      typeof metadata?.carouzo_topup === "string" ||
      typeof metadata?.carouzo_credits === "string";
    if (topup) {
      const credits = Number(metadata?.carouzo_credits);
      return {
        userId,
        kind: "topup",
        credits: Number.isFinite(credits) && credits > 0 ? credits : 0,
      };
    }
    if (
      typeof plan === "string" &&
      (plan === "monthly" || plan === "yearly" || plan === "lifetime")
    ) {
      return { userId, kind: plan, credits: 0 };
    }
    const productId = payment.product_cart?.[0]?.product_id;
    const pack = topupPackFromProductId(productId);
    if (pack) return { userId, kind: "topup", credits: pack.credits };
    let mappedPlan = planFromProductId(productId);
    // Subscription payments may not include product_cart; resolve the plan
    // through the subscription's product id instead.
    if (!mappedPlan && payment.subscription_id) {
      try {
        const sub = await dodoClient().subscriptions.retrieve(
          payment.subscription_id
        );
        mappedPlan = planFromProductId(sub.product_id);
      } catch (err) {
        console.error("Could not retrieve subscription for refunded payment", {
          paymentId,
          subscriptionId: payment.subscription_id,
          err,
        });
      }
    }
    if (mappedPlan) return { userId, kind: mappedPlan, credits: 0 };
    return { userId, kind: null, credits: 0 };
  } catch (err) {
    console.error("Could not retrieve refunded Dodo payment", {
      paymentId,
      err,
    });
    return null;
  }
}

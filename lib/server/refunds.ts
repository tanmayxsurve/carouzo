import type { D1Database } from "@cloudflare/workers-types";
import {
  dodoClient,
  dodoConfigured,
  planFromProductId,
  planProductId,
  topupPackFromProductId,
  type PaidPlan,
} from "./dodo";
import {
  getCustomerForUser,
  getGenerationsSince,
  getLatestUnrefundedPlanPurchase,
  getSubscriptionForUser,
  getUserPlan,
  markSubscriptionRefunded,
  recordBillingPurchase,
  type SubscriptionRow,
} from "./data";

export const REFUND_WINDOW_DAYS = 7;
export const REFUND_WINDOW_MS = REFUND_WINDOW_DAYS * 24 * 60 * 60 * 1000;
export const REFUND_USAGE_CAP_PERCENT = 10;

export type RefundReason =
  | "eligible"
  | "no_active_plan"
  | "no_purchase"
  | "window_expired"
  | "usage_limit";

export type RefundEligibility = {
  eligible: boolean;
  reason: RefundReason;
  plan: PaidPlan | null;
  paymentId: string | null;
  purchasedAt: number | null;
  windowEndsAt: number | null;
  usedSince: number;
  usageCap: number;
  limit: number;
  message: string;
};

export function refundUsageCap(planLimit: number): number {
  return Math.max(1, Math.ceil((planLimit * REFUND_USAGE_CAP_PERCENT) / 100));
}

function formatDay(ms: number): string {
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Whether the signed-in user can self-refund their current plan right now. */
export async function getRefundEligibility(
  db: D1Database,
  userId: string
): Promise<RefundEligibility> {
  const [plan, initialPurchase, subscription] = await Promise.all([
    getUserPlan(db, userId),
    getLatestUnrefundedPlanPurchase(db, userId),
    getSubscriptionForUser(db, userId),
  ]);
  const usageCap = refundUsageCap(plan.limit);

  if (
    !plan.subscriptionActive ||
    plan.plan === "free"
  ) {
    return {
      eligible: false,
      reason: "no_active_plan",
      plan: null,
      paymentId: null,
      purchasedAt: null,
      windowEndsAt: null,
      usedSince: 0,
      usageCap,
      limit: plan.limit,
      message: "You don't have an active paid plan to refund.",
    };
  }

  const paidPlan = plan.plan as PaidPlan;
  let purchase = initialPurchase;

  // Backfill purchases made before billing_purchases existed (or if a payment
  // webhook was missed) from Dodo's payment history. Also check when the newest
  // recorded payment is outside the refund window in case a renewal payment
  // webhook was missed. Best effort — a Dodo API hiccup should never break the
  // Pricing page.
  if (
    (!purchase ||
      purchase.kind !== paidPlan ||
      purchase.purchased_at < Date.now() - REFUND_WINDOW_MS) &&
    dodoConfigured()
  ) {
    try {
      const found = await findMissingPlanPurchase(
        db,
        userId,
        paidPlan,
        subscription
      );
      if (found) {
        purchase = await getLatestUnrefundedPlanPurchase(db, userId);
      }
    } catch (err) {
      console.error("Could not backfill plan purchase for refunds", {
        userId,
        plan: paidPlan,
        err,
      });
    }
  }

  if (!purchase || purchase.kind !== paidPlan) {
    return {
      eligible: false,
      reason: "no_purchase",
      plan: paidPlan,
      paymentId: null,
      purchasedAt: null,
      windowEndsAt: null,
      usedSince: 0,
      usageCap,
      limit: plan.limit,
      message: "We couldn't find an eligible purchase for this plan.",
    };
  }

  const windowEndsAt = purchase.purchased_at + REFUND_WINDOW_MS;
  const usedSince = await getGenerationsSince(
    db,
    userId,
    purchase.purchased_at,
    purchase.usage_baseline
  );

  if (Date.now() > windowEndsAt) {
    return {
      eligible: false,
      reason: "window_expired",
      plan: paidPlan,
      paymentId: purchase.payment_id,
      purchasedAt: purchase.purchased_at,
      windowEndsAt,
      usedSince,
      usageCap,
      limit: plan.limit,
      message: `The 7-day refund window for this purchase ended on ${formatDay(windowEndsAt)}.`,
    };
  }

  if (usedSince > usageCap) {
    return {
      eligible: false,
      reason: "usage_limit",
      plan: paidPlan,
      paymentId: purchase.payment_id,
      purchasedAt: purchase.purchased_at,
      windowEndsAt,
      usedSince,
      usageCap,
      limit: plan.limit,
      message: `The 7-day refund covers up to ${usageCap.toLocaleString()} AI credits — you've used ${usedSince.toLocaleString()} since this purchase.`,
    };
  }

  return {
    eligible: true,
    reason: "eligible",
    plan: paidPlan,
    paymentId: purchase.payment_id,
    purchasedAt: purchase.purchased_at,
    windowEndsAt,
    usedSince,
    usageCap,
    limit: plan.limit,
    message: `7-day money-back guarantee available until ${formatDay(windowEndsAt)}.`,
  };
}

type DodoPaymentSummary = {
  payment_id: string;
  created_at: string;
  status?: string | null;
  refund_status?: string | null;
  subscription_id?: string | null;
  subscription_ids?: string[];
  metadata?: Record<string, unknown>;
  total_amount?: number | null;
  currency?: string | null;
};

function paymentSubscriptionId(p: DodoPaymentSummary): string | null {
  if (typeof p.subscription_id === "string") return p.subscription_id;
  if (Array.isArray(p.subscription_ids) && p.subscription_ids.length > 0) {
    return p.subscription_ids[0];
  }
  return null;
}

/**
 * Fallback for purchases recorded before billing_purchases existed (or if a
 * payment.succeeded webhook was missed): finds a matching Dodo payment within
 * the 7-day window and records it conservatively with baseline 0.
 */
export async function findMissingPlanPurchase(
  db: D1Database,
  userId: string,
  plan: PaidPlan,
  subscription: SubscriptionRow | null
): Promise<boolean> {
  const customerId =
    subscription?.dodo_customer_id ??
    (await getCustomerForUser(db, userId))?.customerId ??
    null;
  if (!customerId) return false;

  const client = dodoClient();
  const cutoff = Date.now() - REFUND_WINDOW_MS;
  const configuredProductId = planProductId(plan);
  let match: {
    paymentId: string;
    purchasedAt: number;
    subscriptionId: string | null;
    productId: string | null;
    amount: number | null;
    currency: string | null;
  } | null = null;

  for await (const raw of client.payments.list({
    customer_id: customerId,
    product_id: configuredProductId,
    page_size: 50,
  })) {
    const p = raw as unknown as DodoPaymentSummary;
    const created = Date.parse(p.created_at);
    if (!Number.isFinite(created) || created < cutoff) continue;
    if (p.status && p.status !== "succeeded") continue;
    if (p.refund_status) continue;

    const subId = paymentSubscriptionId(p);
    let matches: boolean;
    if (plan === "lifetime") {
      matches = subscription?.dodo_subscription_id
        ? subscription.dodo_subscription_id === p.payment_id
        : p.metadata?.carouzo_plan === plan;
    } else if (subscription?.dodo_subscription_id) {
      // Match the exact active subscription so a payment from an older or
      // duplicate subscription can't be used for a refund.
      matches = subId === subscription.dodo_subscription_id;
    } else {
      matches = p.metadata?.carouzo_plan === plan;
    }
    if (!matches) continue;

    const candidate = {
      paymentId: p.payment_id,
      purchasedAt: created,
      subscriptionId: subId,
      productId: configuredProductId ?? null,
      amount: typeof p.total_amount === "number" ? p.total_amount : null,
      currency: typeof p.currency === "string" ? p.currency : null,
    };
    if (!match || candidate.purchasedAt > match.purchasedAt) {
      match = candidate;
    }
  }

  if (!match) return false;
  await recordBillingPurchase(db, {
    paymentId: match.paymentId,
    userId,
    kind: plan,
    subscriptionId: match.subscriptionId,
    productId: match.productId,
    amount: match.amount,
    currency: match.currency,
    purchasedAt: match.purchasedAt,
    usageBaseline: 0,
  });
  return true;
}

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
    if (typeof plan === "string" && (plan === "monthly" || plan === "yearly" || plan === "lifetime")) {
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

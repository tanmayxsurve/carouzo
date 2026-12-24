import { Webhooks } from "@dodopayments/nextjs";
import { NextResponse, type NextRequest } from "next/server";
import type { D1Database } from "@cloudflare/workers-types";
import {
  claimRefundEvent,
  deductTopupCredits,
  findUserIdByCustomerId,
  getBillingPurchase,
  getMonthlyGenerationsForMonth,
  getSubscriptionForUser,
  getTopupPurchaseByPayment,
  grantLifetimePool,
  grantTopupCredits,
  markPurchaseRefunded,
  monthKey,
  recordBillingPurchase,
  upsertSubscription,
  type SubscriptionRow,
} from "@/lib/server/data";
import { getBindings } from "@/lib/server/cloudflare";
import {
  PAID_PLANS,
  dodoClient,
  planFromProductId,
  topupPackFromId,
  topupPackFromProductId,
  type PaidPlan,
} from "@/lib/server/dodo";
import {
  resolveRefundedPayment,
  revokePlanForRefund,
} from "@/lib/server/refunds";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AnyData = Record<string, unknown>;

function metadataPlan(data: AnyData): PaidPlan | null {
  const metadata = data?.metadata as { carouzo_plan?: unknown } | undefined;
  const p = metadata?.carouzo_plan;
  return typeof p === "string" && PAID_PLANS.includes(p as PaidPlan)
    ? (p as PaidPlan)
    : null;
}

function customerIdOf(data: AnyData): string | null {
  const customer = data?.customer as { customer_id?: unknown } | undefined;
  return typeof customer?.customer_id === "string" ? customer.customer_id : null;
}

function firstProductId(data: AnyData): unknown {
  return Array.isArray(data?.product_cart)
    ? (data.product_cart as { product_id?: unknown }[])[0]?.product_id
    : undefined;
}

function timestampOf(value: unknown): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "string") {
    const t = Date.parse(value);
    if (Number.isFinite(t)) return t;
  }
  if (typeof value === "number" && Number.isFinite(value)) return value;
  return Date.now();
}

function firstSubscriptionId(data: AnyData): string | null {
  if (typeof data?.subscription_id === "string") return data.subscription_id;
  if (Array.isArray(data?.subscription_ids)) {
    const first = (data.subscription_ids as unknown[])[0];
    if (typeof first === "string") return first;
  }
  return null;
}

/**
 * Resolves the Carouzo user for a webhook payload: checkout metadata first,
 * then the Dodo customer_id via billing_mappings.
 */
export async function resolveUserId(
  db: D1Database,
  data: AnyData
): Promise<{ userId: string | null; customerId: string | null }> {
  const customerId = customerIdOf(data);
  let userId: string | null = null;
  const metadata = data?.metadata as { carouzo_user_id?: unknown } | undefined;
  if (typeof metadata?.carouzo_user_id === "string") {
    userId = metadata.carouzo_user_id;
  }
  if (!userId && customerId) {
    userId = await findUserIdByCustomerId(db, customerId);
  }
  return { userId, customerId };
}

const RECURRING_ACTIVE_STATUSES = new Set([
  "active",
  "past_due",
  "on_hold",
  "paused",
]);

/**
 * Cancels the user's existing recurring Dodo subscription after they buy
 * Lifetime, so they aren't billed again. Best effort — lifetime is still
 * granted if Dodo rejects the cancel (the failure is logged).
 */
async function cancelRecurringAfterLifetime(
  userId: string,
  existing: SubscriptionRow | null
): Promise<void> {
  if (!existing) return;
  if (existing.plan === "lifetime") return;
  if (!RECURRING_ACTIVE_STATUSES.has(existing.status)) return;
  const subscriptionId = existing.dodo_subscription_id;
  if (!subscriptionId) return;
  try {
    await dodoClient().subscriptions.update(subscriptionId, {
      status: "cancelled",
      cancel_at_next_billing_date: true,
      cancel_reason: "cancelled_by_merchant",
      cancellation_comment: "Upgraded to Carouzo Lifetime",
    });
    console.log("Cancelled old recurring subscription after lifetime upgrade", {
      userId,
    });
  } catch (err) {
    console.error(
      "Could not cancel old recurring subscription after lifetime upgrade",
      { userId, subscriptionId, err }
    );
  }
}

/**
 * Applies a verified subscription event (monthly/yearly) to the user's plan.
 */
async function applySubscription(payload: { type: string; data: unknown }) {
  const data = payload.data as AnyData;
  const plan = metadataPlan(data) ?? planFromProductId(data?.product_id);
  if (!plan || plan === "lifetime") return; // lifetime comes via payment events

  const { DB } = await getBindings();
  if (!DB) {
    throw new Error("D1 binding missing while processing Dodo webhook.");
  }
  const { userId, customerId } = await resolveUserId(DB, data);
  if (!userId) {
    console.error("Dodo webhook: no Carouzo user for subscription", {
      subscriptionId: data?.subscription_id,
      customerId,
    });
    return;
  }

  const existing = await getSubscriptionForUser(DB, userId);
  const eventSubscriptionId =
    typeof data?.subscription_id === "string" ? data.subscription_id : null;

  // Lifetime is permanent: stale events from a previous recurring subscription
  // (cancelled/expired/renewed/etc.) must never downgrade the user.
  if (existing?.plan === "lifetime") {
    console.log("Dodo webhook: ignoring subscription event for lifetime user", {
      userId,
      type: payload.type,
      subscriptionId: eventSubscriptionId,
    });
    return;
  }

  // A refunded subscription is over; ignore any trailing events from that
  // same subscription id (a brand-new subscription id is still allowed).
  if (
    existing?.status === "refunded" &&
    existing.dodo_subscription_id &&
    eventSubscriptionId === existing.dodo_subscription_id
  ) {
    console.log("Dodo webhook: ignoring subscription event for refunded sub", {
      userId,
      type: payload.type,
      subscriptionId: eventSubscriptionId,
    });
    return;
  }

  // While a subscription is active, events from any other subscription id are
  // stale (e.g. the cancellation of a previous plan) and must not overwrite it.
  // Once the stored subscription is cancelled/expired, a new subscription id
  // is allowed through — this is the normal monthly → yearly switch flow.
  const existingActive =
    existing !== null && RECURRING_ACTIVE_STATUSES.has(existing.status);
  if (
    existingActive &&
    existing.dodo_subscription_id &&
    eventSubscriptionId &&
    existing.dodo_subscription_id !== eventSubscriptionId
  ) {
    console.log("Dodo webhook: ignoring stale subscription event", {
      userId,
      type: payload.type,
      eventSubscriptionId,
      currentSubscriptionId: existing.dodo_subscription_id,
    });
    return;
  }

  const status = typeof data?.status === "string" ? data.status : "";
  let periodEnd: number | null = null;
  const nextBilling = data?.next_billing_date;
  const parsedPeriodEnd =
    typeof nextBilling === "string"
      ? Date.parse(nextBilling)
      : nextBilling instanceof Date
        ? nextBilling.getTime()
        : NaN;
  if (Number.isFinite(parsedPeriodEnd)) periodEnd = parsedPeriodEnd;
  await upsertSubscription(DB, userId, {
    plan,
    status,
    dodoCustomerId: customerId,
    dodoSubscriptionId: eventSubscriptionId,
    currentPeriodEnd: periodEnd,
  });
  console.log("Dodo subscription webhook applied", {
    userId,
    plan,
    status,
  });
}

/**
 * Payment events:
 * - AI credit top-up packs → add credits to the user's balance (idempotent).
 * - Monthly/Yearly → record the payment for billing history/reversals (the plan
 *   itself is granted via subscription.* events).
 * - Lifetime → record the payment, grant the plan forever and cancel any old
 *   recurring subscription.
 */
async function applyPaymentSucceeded(payload: { type: string; data: unknown }) {
  const data = payload.data as AnyData;
  const paymentStatus = typeof data?.status === "string" ? data.status : "";
  const metadata = data?.metadata as { carouzo_topup?: unknown } | undefined;
  const topupPack =
    topupPackFromId(metadata?.carouzo_topup) ??
    topupPackFromProductId(firstProductId(data));

  if (topupPack) {
    if (
      paymentStatus === "failed" ||
      paymentStatus === "cancelled" ||
      (paymentStatus && paymentStatus !== "succeeded")
    ) {
      console.log("Dodo top-up payment not succeeded; skipping credit grant", {
        paymentId: data?.payment_id,
        status: paymentStatus,
      });
      return;
    }
    const { DB } = await getBindings();
    if (!DB) {
      throw new Error("D1 binding missing while processing Dodo top-up.");
    }
    const { userId, customerId } = await resolveUserId(DB, data);
    if (!userId) {
      console.error("Dodo webhook: no Carouzo user for top-up payment", {
        paymentId: data?.payment_id,
        customerId,
      });
      return;
    }
    const paymentId =
      typeof data?.payment_id === "string" ? data.payment_id : null;
    if (!paymentId) {
      console.error("Dodo webhook: top-up payment is missing payment_id");
      return;
    }
    const granted = await grantTopupCredits(
      DB,
      userId,
      paymentId,
      topupPack.id,
      topupPack.credits
    );
    await recordBillingPurchase(DB, {
      paymentId,
      userId,
      kind: "topup",
      productId:
        typeof firstProductId(data) === "string"
          ? (firstProductId(data) as string)
          : null,
      amount:
        typeof data?.total_amount === "number" ? data.total_amount : null,
      currency: typeof data?.currency === "string" ? data.currency : null,
      purchasedAt: timestampOf(data?.created_at),
      usageBaseline: 0,
    });
    console.log(
      granted
        ? "Dodo top-up credits granted"
        : "Dodo top-up duplicate payment ignored",
      { userId, packId: topupPack.id, credits: topupPack.credits, paymentId }
    );
    return;
  }

  const plan = metadataPlan(data) ?? planFromProductId(firstProductId(data));
  if (!plan) return;
  if (
    paymentStatus === "failed" ||
    paymentStatus === "cancelled" ||
    (paymentStatus && paymentStatus !== "succeeded" && paymentStatus !== "processing")
  ) {
    return;
  }

  const { DB } = await getBindings();
  if (!DB) {
    throw new Error("D1 binding missing while processing Dodo payment.");
  }
  const { userId, customerId } = await resolveUserId(DB, data);
  if (!userId) {
    console.error("Dodo webhook: no Carouzo user for plan payment", {
      paymentId: data?.payment_id,
      customerId,
    });
    return;
  }
  const paymentId =
    typeof data?.payment_id === "string" ? data.payment_id : null;
  if (!paymentId) {
    console.error("Dodo webhook: plan payment is missing payment_id");
    return;
  }

  const purchasedAt = timestampOf(data?.created_at);
  await recordBillingPurchase(DB, {
    paymentId,
    userId,
    kind: plan,
    subscriptionId: firstSubscriptionId(data),
    productId:
      typeof firstProductId(data) === "string"
        ? (firstProductId(data) as string)
        : null,
    amount:
      typeof data?.total_amount === "number" ? data.total_amount : null,
    currency: typeof data?.currency === "string" ? data.currency : null,
    purchasedAt,
    usageBaseline: await getMonthlyGenerationsForMonth(
      DB,
      userId,
      monthKey(new Date(purchasedAt))
    ),
  });

  if (plan === "monthly" || plan === "yearly") {
    // Recurring plans are granted via subscription.* events.
    console.log("Dodo plan payment recorded for refunds", {
      userId,
      plan,
      paymentId,
    });
    return;
  }

  const existing = await getSubscriptionForUser(DB, userId);
  await upsertSubscription(DB, userId, {
    plan: "lifetime",
    status:
      paymentStatus === "succeeded" || paymentStatus === "processing"
        ? "active"
        : paymentStatus,
    dodoCustomerId: customerId,
    dodoSubscriptionId: paymentId,
    currentPeriodEnd: null, // never exp
  });
  // Grant the one-time Lifetime credit pool (idempotent per purchase payment).
  const lifetimeCredits = Number(process.env.LIFETIME_CREDITS);
  await grantLifetimePool(
    DB,
    userId,
    paymentId,
    Number.isFinite(lifetimeCredits) && lifetimeCredits > 0 ? lifetimeCredits : 1500
  );
  await cancelRecurringAfterLifetime(userId, existing);
  console.log("Dodo lifetime grant applied", { userId });
}

/**
 * Handles refunds/reversals issued by Dodo Payments: plan refunds revoke access
 * and cancel the recurring subscription; top-up refunds remove the granted
 * credits. Carouzo does not offer refunds to customers.
 */
async function applyRefundSucceeded(payload: { type: string; data: unknown }) {
  const data = payload.data as AnyData;
  const refundStatus = typeof data?.status === "string" ? data.status : "";
  if (refundStatus && refundStatus !== "succeeded") return;
  const refundId = typeof data?.refund_id === "string" ? data.refund_id : null;
  const paymentId =
    typeof data?.payment_id === "string" ? data.payment_id : null;
  if (!refundId || !paymentId) {
    console.error("Dodo refund webhook: missing refund_id or payment_id");
    return;
  }

  const { DB } = await getBindings();
  if (!DB) {
    throw new Error("D1 binding missing while processing Dodo refund.");
  }

  const purchase = await getBillingPurchase(DB, paymentId);
  let userId: string | null = purchase?.user_id ?? null;
  let kind: string | null = purchase?.kind ?? null;
  let credits = 0;

  const topup = await getTopupPurchaseByPayment(DB, paymentId);
  if (topup) {
    userId = userId ?? topup.user_id;
    kind = "topup";
    credits = topup.credits;
  }

  let resolved: Awaited<ReturnType<typeof resolveRefundedPayment>> | undefined;
  if (!userId || !kind) {
    resolved = await resolveRefundedPayment(paymentId);
    if (!resolved && !kind) {
      // Dodo lookup failed; throw so Dodo retries instead of dropping the
      // refund and leaving the paid plan active.
      throw new Error(
        `Could not resolve refunded Dodo payment ${paymentId} (refund ${refundId})`
      );
    }
    if (resolved) {
      userId = userId ?? resolved.userId;
      kind = kind ?? resolved.kind;
      credits = credits || resolved.credits;
    }
  }
  if (!userId) {
    const fromPayload = await resolveUserId(DB, data);
    userId = fromPayload.userId;
  }
  if (!userId) {
    console.error("Dodo refund webhook: could not resolve user", {
      refundId,
      paymentId,
    });
    return;
  }

  const claimed = await claimRefundEvent(DB, {
    refundId,
    paymentId,
    userId,
    kind,
  });
  if (!claimed) {
    console.log("Dodo refund webhook: duplicate refund ignored", {
      refundId,
      paymentId,
    });
    return;
  }

  if (kind === "topup") {
    if (!credits) {
      resolved =
        resolved === undefined
          ? await resolveRefundedPayment(paymentId)
          : resolved;
      if (!resolved) {
        throw new Error(
          `Could not resolve refunded top-up payment ${paymentId} (refund ${refundId})`
        );
      }
      credits = resolved.credits;
    }
    await deductTopupCredits(DB, userId, credits);
    if (purchase) {
      await markPurchaseRefunded(DB, paymentId, refundId, Date.now());
    }
    console.log("Dodo top-up refund processed", {
      userId,
      paymentId,
      refundId,
      credits,
    });
    return;
  }

  if (kind !== "monthly" && kind !== "yearly" && kind !== "lifetime") {
    console.error(
      "Dodo refund webhook: unrecognized payment kind; not revoking plan",
      { refundId, paymentId, userId, kind }
    );
    return;
  }

  // A refund of an older plan (e.g. a previous Monthly payment after the user
  // upgraded to Lifetime) must not revoke the plan they currently hold.
  const subscription = await getSubscriptionForUser(DB, userId);
  const currentPlan = subscription?.plan;
  const isCurrentPlanRefund =
    !kind ||
    !currentPlan ||
    currentPlan === kind ||
    currentPlan === "free" ||
    subscription?.status === "refunded";

  if (isCurrentPlanRefund) {
    await revokePlanForRefund(DB, userId, "Refund issued via Dodo");
  } else {
    console.log(
      "Dodo refund is for a previous plan; keeping the current plan active",
      { userId, paymentId, refundId, kind, currentPlan }
    );
  }
  if (purchase) {
    await markPurchaseRefunded(DB, paymentId, refundId, Date.now());
  }
  console.log("Dodo plan refund processed", {
    userId,
    paymentId,
    refundId,
    kind,
  });
}

const webhookConfig = {
  onSubscriptionActive: applySubscription,
  onSubscriptionRenewed: applySubscription,
  onSubscriptionUpdated: applySubscription,
  onSubscriptionPlanChanged: applySubscription,
  onSubscriptionPastDue: applySubscription,
  onSubscriptionOnHold: applySubscription,
  onSubscriptionPaused: applySubscription,
  onSubscriptionUnpaused: applySubscription,
  onSubscriptionCancelled: applySubscription,
  onSubscriptionExpired: applySubscription,
  onSubscriptionFailed: applySubscription,
  onPaymentSucceeded: applyPaymentSucceeded,
  onRefundSucceeded: applyRefundSucceeded,
};

export async function POST(req: NextRequest) {
  const webhookKey = process.env.DODO_PAYMENTS_WEBHOOK_KEY;
  if (!webhookKey) {
    return NextResponse.json(
      {
        error: "not_configured",
        message: "Billing webhooks aren't configured on this deployment.",
      },
      { status: 503 }
    );
  }
  // Build lazily: the adaptor validates the (base64) secret at construction.
  const handler = Webhooks({ webhookKey, ...webhookConfig });
  return handler(req);
}

import { Webhooks } from "@dodopayments/nextjs";
import { NextResponse, type NextRequest } from "next/server";
import type { D1Database } from "@cloudflare/workers-types";
import {
  findUserIdByCustomerId,
  getSubscriptionForUser,
  grantTopupCredits,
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
 * One-time purchases arrive as payment.succeeded:
 * - AI credit top-up packs → add credits to the user's balance (idempotent).
 * - Lifetime → grant the plan forever and cancel any old recurring subscription.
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
    console.log(
      granted
        ? "Dodo top-up credits granted"
        : "Dodo top-up duplicate payment ignored",
      { userId, packId: topupPack.id, credits: topupPack.credits, paymentId }
    );
    return;
  }

  const plan = metadataPlan(data) ?? planFromProductId(firstProductId(data));
  if (!plan || plan === "monthly" || plan === "yearly") {
    // Recurring plans are granted via subscription.* events.
    return;
  }
  if (paymentStatus === "failed" || paymentStatus === "cancelled") return;

  const { DB } = await getBindings();
  if (!DB) {
    throw new Error("D1 binding missing while processing Dodo webhook.");
  }
  const { userId, customerId } = await resolveUserId(DB, data);
  if (!userId) {
    console.error("Dodo webhook: no Carouzo user for lifetime payment", {
      paymentId: data?.payment_id,
      customerId,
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
    dodoSubscriptionId:
      typeof data?.payment_id === "string" ? data.payment_id : null,
    currentPeriodEnd: null, // never exp
  });
  await cancelRecurringAfterLifetime(userId, existing);
  console.log("Dodo lifetime grant applied", { userId });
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

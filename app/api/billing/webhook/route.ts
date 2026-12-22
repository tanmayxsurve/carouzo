import { Webhooks } from "@dodopayments/nextjs";
import { NextResponse, type NextRequest } from "next/server";
import type { D1Database } from "@cloudflare/workers-types";
import {
  findUserIdByCustomerId,
  upsertSubscription,
} from "@/lib/server/data";
import { getBindings } from "@/lib/server/cloudflare";
import {
  PAID_PLANS,
  planFromProductId,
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

  const status = typeof data?.status === "string" ? data.status : "";
  let periodEnd: number | null = null;
  if (typeof data?.next_billing_date === "string") {
    const t = Date.parse(data.next_billing_date);
    if (Number.isFinite(t)) periodEnd = t;
  }
  await upsertSubscription(DB, userId, {
    plan,
    status,
    dodoCustomerId: customerId,
    dodoSubscriptionId:
      typeof data?.subscription_id === "string" ? data.subscription_id : null,
    currentPeriodEnd: periodEnd,
  });
  console.log("Dodo subscription webhook applied", {
    userId,
    plan,
    status,
  });
}

/**
 * One-time purchases (Lifetime) arrive as payment.succeeded — there are no
 * subscription events for them, so grant the plan here.
 */
async function applyPaymentSucceeded(payload: { type: string; data: unknown }) {
  const data = payload.data as AnyData;
  const plan =
    metadataPlan(data) ??
    planFromProductId(
      Array.isArray(data?.product_cart)
        ? (data.product_cart as { product_id?: unknown }[])[0]?.product_id
        : undefined
    );
  if (!plan || plan === "monthly" || plan === "yearly") {
    // Recurring plans are granted via subscription.* events.
    return;
  }
  const paymentStatus = typeof data?.status === "string" ? data.status : "";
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
  await upsertSubscription(DB, userId, {
    plan: "lifetime",
    status:
      paymentStatus === "succeeded" || paymentStatus === "processing"
        ? "active"
        : paymentStatus,
    dodoCustomerId: customerId,
    dodoSubscriptionId:
      typeof data?.payment_id === "string" ? data.payment_id : null,
    currentPeriodEnd: null, // never expires
  });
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
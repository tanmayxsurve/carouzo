import { Webhooks } from "@dodopayments/nextjs";
import { NextResponse, type NextRequest } from "next/server";
import {
  findUserIdByCustomerId,
  upsertSubscription,
} from "@/lib/server/data";
import { getBindings } from "@/lib/server/cloudflare";
import { subscriptionFromWebhook } from "@/lib/server/dodo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Applies a verified subscription event to the user's plan.
 * Identity comes from the checkout metadata (carouzo_user_id) or, failing
 * that, from the Dodo customer_id mapped during checkout.
 */
async function applySubscription(payload: { type: string; data: unknown }) {
  const info = await subscriptionFromWebhook(
    payload.data as Record<string, unknown>
  );

  const { DB } = await getBindings();
  if (!DB) {
    throw new Error("D1 binding missing while processing Dodo webhook.");
  }

  let userId: string | null = info.metadataUserId;
  if (!userId && info.customerId) {
    userId = await findUserIdByCustomerId(DB, info.customerId);
  }
  if (!userId) {
    console.error("Dodo webhook: no Carouzo user for subscription", {
      subscriptionId: info.subscriptionId,
      customerId: info.customerId,
      metadataUserId: info.metadataUserId,
    });
    return;
  }

  await upsertSubscription(DB, userId, {
    plan: "pro",
    status: info.status,
    dodoCustomerId: info.customerId,
    dodoSubscriptionId: info.subscriptionId,
    currentPeriodEnd: info.periodEnd,
  });
  console.log("Dodo webhook applied", {
    userId,
    status: info.status,
    subscriptionId: info.subscriptionId,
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
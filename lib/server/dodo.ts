import DodoPayments from "dodopayments";

export type DodoEnvironment = "test_mode" | "live_mode";

export function dodoConfigured(): boolean {
  return Boolean(
    process.env.DODO_PAYMENTS_API_KEY &&
      process.env.DODO_PAYMENTS_WEBHOOK_KEY &&
      process.env.DODO_PAYMENTS_PRO_PRODUCT_ID
  );
}

export function dodoClient(): DodoPayments {
  const environment: DodoEnvironment =
    process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode"
      ? "live_mode"
      : "test_mode";
  return new DodoPayments({
    bearerToken: process.env.DODO_PAYMENTS_API_KEY!,
    environment,
  });
}

export function proProductId(): string {
  return process.env.DODO_PAYMENTS_PRO_PRODUCT_ID!;
}

export function proPriceText(): string {
  return process.env.DODO_PAYMENTS_PRO_PRICE_TEXT || "$8/month";
}

export function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || "https://carouzo.workers.dev";
}

/**
 * Maps a verified Dodo subscription webhook payload to Carouzo state.
 * Identity resolution: metadata.carouzo_user_id first (set on the checkout
 * session), then the Dodo customer_id via billing_mappings.
 */
export async function subscriptionFromWebhook(data: Record<string, unknown>) {
  const metadata = data?.metadata as
    | { carouzo_user_id?: unknown }
    | undefined;
  const metadataUserId =
    typeof metadata?.carouzo_user_id === "string"
      ? metadata.carouzo_user_id
      : null;
  const customer = data?.customer as { customer_id?: unknown } | undefined;
  const customerId =
    typeof customer?.customer_id === "string" ? customer.customer_id : null;
  const subscriptionId =
    typeof data?.subscription_id === "string" ? data.subscription_id : null;
  const status = typeof data?.status === "string" ? data.status : "";
  let periodEnd: number | null = null;
  if (typeof data?.next_billing_date === "string") {
    const t = Date.parse(data.next_billing_date);
    if (Number.isFinite(t)) periodEnd = t;
  } else if (data?.next_billing_date instanceof Date) {
    periodEnd = data.next_billing_date.getTime();
  }
  return {
    metadataUserId,
    customerId,
    subscriptionId,
    status,
    periodEnd,
  };
}
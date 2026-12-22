import DodoPayments from "dodopayments";

export type DodoEnvironment = "test_mode" | "live_mode";

/** Paid plan tiers. Free is not listed — it's the absence of any of these. */
export type PaidPlan = "monthly" | "yearly" | "lifetime";

export const PAID_PLANS: PaidPlan[] = ["monthly", "yearly", "lifetime"];

export const PLAN_LABELS: Record<PaidPlan, string> = {
  monthly: "Monthly plan",
  yearly: "Yearly plan",
  lifetime: "Lifetime plan",
};

const PLAN_PRODUCT_ENV: Record<PaidPlan, string> = {
  monthly: "DODO_MONTHLY_PRODUCT_ID",
  yearly: "DODO_YEARLY_PRODUCT_ID",
  lifetime: "DODO_LIFETIME_PRODUCT_ID",
};

function env(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() !== "" ? v.trim() : undefined;
}

export function dodoConfigured(): boolean {
  return Boolean(
    process.env.DODO_PAYMENTS_API_KEY &&
      process.env.DODO_PAYMENTS_WEBHOOK_KEY &&
      (PAID_PLANS.some((p) => env(PLAN_PRODUCT_ENV[p])) ||
        env("DODO_PAYMENTS_PRO_PRODUCT_ID")) // legacy single-Pro compatibility
  );
}

export function dodoEnvironment(): DodoEnvironment {
  return process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode"
    ? "live_mode"
    : "test_mode";
}

export function dodoClient(): DodoPayments {
  return new DodoPayments({
    bearerToken: process.env.DODO_PAYMENTS_API_KEY!,
    environment: dodoEnvironment(),
  });
}

/** Product id to sell for a plan, or the legacy Pro product for monthly. */
export function planProductId(plan: PaidPlan): string | undefined {
  const direct = env(PLAN_PRODUCT_ENV[plan]);
  if (direct) return direct;
  if (plan === "monthly") return env("DODO_PAYMENTS_PRO_PRODUCT_ID");
  return undefined;
}

/** Reverse map: which plan owns this Dodo product id (null if unknown). */
export function planFromProductId(productId: unknown): PaidPlan | null {
  if (typeof productId !== "string") return null;
  for (const plan of PAID_PLANS) {
    const id = env(PLAN_PRODUCT_ENV[plan]);
    if (id && id === productId) return plan;
  }
  if (env("DODO_PAYMENTS_PRO_PRODUCT_ID") === productId) return "monthly";
  return null;
}

export function monthlyPriceText(): string {
  return process.env.DODO_MONTHLY_PRICE_TEXT || "$5/month";
}

export function yearlyPriceText(): string {
  return process.env.DODO_YEARLY_PRICE_TEXT || "$49/year";
}

export function lifetimePriceText(): string {
  return process.env.DODO_LIFETIME_PRICE_TEXT || "$99 one-time";
}

export function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || "https://carouzo.workers.dev";
}
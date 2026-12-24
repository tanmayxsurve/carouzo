export type PlanName = "free" | "monthly" | "yearly" | "lifetime";

/** The signed-in user's plan and AI-credit usage for the current month. */
export type PlanStatus = {
  plan: PlanName;
  status: string; // Dodo subscription status or "none"
  limit: number;
  used: number;
  /** Unused monthly plan credits (resets on the 1st). */
  remaining: number;
  /** Purchased top-up credits (never expire, used after monthly credits). */
  topupCredits: number;
  /** Lifetime plan one-time pool (never expires, no monthly reset). */
  lifetimeCredits: number;
  /** remaining + topupCredits + lifetimeCredits: total AI actions left. */
  totalRemaining: number;
  subscriptionActive: boolean;
  periodEnd: number | null;
};

export const PLAN_LABELS: Record<PlanName, string> = {
  free: "Free plan",
  monthly: "Monthly plan",
  yearly: "Yearly plan",
  lifetime: "Lifetime plan",
};

export type TopupPackId = "100" | "500" | "1500";

export type TopupPack = {
  id: TopupPackId;
  name: string;
  credits: number;
  price: string;
  sub: string;
  productEnv: string;
};

/** One-time AI credit top-up packs (prices shown in USD). */
export const TOPUP_PACKS: readonly TopupPack[] = [
  {
    id: "100",
    name: "Starter",
    credits: 100,
    price: "$4",
    sub: "Quick recharge",
    productEnv: "DODO_TOPUP_100_PRODUCT_ID",
  },
  {
    id: "500",
    name: "Plus",
    credits: 500,
    price: "$16",
    sub: "Most popular",
    productEnv: "DODO_TOPUP_500_PRODUCT_ID",
  },
  {
    id: "1500",
    name: "Power",
    credits: 1500,
    price: "$45",
    sub: "Best value",
    productEnv: "DODO_TOPUP_1500_PRODUCT_ID",
  },
];

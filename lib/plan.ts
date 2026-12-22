export type PlanName = "free" | "monthly" | "yearly" | "lifetime";

/** The signed-in user's plan and AI-credit usage for the current month. */
export type PlanStatus = {
  plan: PlanName;
  status: string; // Dodo subscription status or "none"
  limit: number;
  used: number;
  remaining: number;
  subscriptionActive: boolean;
  periodEnd: number | null;
};

export const PLAN_LABELS: Record<PlanName, string> = {
  free: "Free plan",
  monthly: "Monthly plan",
  yearly: "Yearly plan",
  lifetime: "Lifetime plan",
};

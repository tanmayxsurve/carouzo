"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { useAppConfig } from "@/components/AppConfig";
import type { PlanStatus } from "./plan";

function normalize(raw: Partial<PlanStatus>): PlanStatus {
  const limit = typeof raw.limit === "number" ? raw.limit : 0;
  const used = typeof raw.used === "number" ? raw.used : 0;
  const remaining =
    typeof raw.remaining === "number"
      ? Math.max(0, raw.remaining)
      : Math.max(0, limit - used);
  const topupCredits =
    typeof raw.topupCredits === "number" ? Math.max(0, raw.topupCredits) : 0;
  const lifetimeCredits =
    typeof raw.lifetimeCredits === "number" ? Math.max(0, raw.lifetimeCredits) : 0;
  const totalRemaining =
    typeof raw.totalRemaining === "number"
      ? Math.max(0, raw.totalRemaining)
      : remaining + topupCredits + lifetimeCredits;
  return {
    plan:
      raw.plan === "monthly" || raw.plan === "yearly" || raw.plan === "lifetime"
        ? raw.plan
        : "free",
    status: typeof raw.status === "string" ? raw.status : "none",
    limit,
    used,
    remaining,
    topupCredits,
    lifetimeCredits,
    totalRemaining,
    subscriptionActive: Boolean(raw.subscriptionActive),
    periodEnd: typeof raw.periodEnd === "number" ? raw.periodEnd : null,
  };
}

type PlanStore = {
  status: PlanStatus | null;
  failed: boolean;
  refresh: () => Promise<void>;
  /** Applies an authoritative usage snapshot returned by an AI endpoint. */
  applyUsage: (usage?: PlanStatus | null) => void;
};

let inflight: Promise<void> | null = null;

export const usePlanStore = create<PlanStore>((set, get) => ({
  status: null,
  failed: false,
  refresh: () => {
    if (inflight) return inflight;
    inflight = (async () => {
      try {
        const res = await fetch("/api/billing/status", { cache: "no-store" });
        if (!res.ok) throw new Error("status failed");
        const data = (await res.json()) as Partial<PlanStatus>;
        set({ status: normalize(data), failed: false });
      } catch {
        if (!get().status) set({ failed: true });
      } finally {
        inflight = null;
      }
    })();
    return inflight;
  },
  applyUsage: (usage) => {
    if (!usage || typeof usage.limit !== "number") return;
    set({ status: normalize(usage), failed: false });
  },
}));

/**
 * Loads the user's plan/credit status once and refreshes it when the tab
 * regains focus (e.g. after returning from checkout), so counts stay live.
 */
export function useLivePlanStatus(): {
  status: PlanStatus | null;
  failed: boolean;
} {
  const { authEnabled } = useAppConfig();
  const status = usePlanStore((s) => s.status);
  const failed = usePlanStore((s) => s.failed);
  const refresh = usePlanStore((s) => s.refresh);

  useEffect(() => {
    if (!authEnabled) return;
    void refresh();
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [authEnabled, refresh]);

  return {
    status: authEnabled ? status : null,
    failed: authEnabled ? failed : true,
  };
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { useAppConfig } from "@/components/AppConfig";

type PlanStatus = {
  plan: "free" | "monthly" | "yearly" | "lifetime";
  status: string;
  limit: number;
  used: number;
  subscriptionActive: boolean;
  periodEnd: number | null;
};

const PAID_LABELS: Record<string, string> = {
  monthly: "Monthly plan",
  yearly: "Yearly plan",
  lifetime: "Lifetime plan",
  pro: "Pro plan",
};

/** Small plan/quota strip at the top of the workspace. */
export function PlanBar() {
  const { authEnabled } = useAppConfig();
  const [status, setStatus] = useState<PlanStatus | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!authEnabled) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/billing/status", { cache: "no-store" });
        if (!res.ok) throw new Error();
        const data = (await res.json()) as PlanStatus;
        if (!cancelled) setStatus(data);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authEnabled]);

  if (!authEnabled || failed) return null;

  if (!status) {
    return (
      <div className="mt-6 flex h-11 items-center justify-center rounded-2xl border border-app-border bg-app-panel text-app-faint">
        <Loader2 size={14} className="mr-2 animate-spin" />
        Checking your plan…
      </div>
    );
  }

  if (status.subscriptionActive) {
    const label = PAID_LABELS[status.plan] ?? "Paid plan";
    return (
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D7FF3F]/50 bg-app-panel px-4 py-3">
        <p className="text-[12.5px] font-semibold text-app-text">
          <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#D7FF3F]" />
          {label} · {status.limit.toLocaleString()} generations / month
          {status.plan === "lifetime" && " · no renewals"}
        </p>
        <Link
          href="/api/billing/portal"
          className="text-[12px] font-semibold text-app-muted transition hover:text-app-text"
        >
          Manage subscription →
        </Link>
      </div>
    );
  }

  const used = Math.min(status.used, status.limit);
  const pct = status.limit > 0 ? Math.round((used / status.limit) * 100) : 0;

  return (
    <div className="mt-6 rounded-2xl border border-app-border bg-app-panel px-4 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12.5px] font-semibold text-app-text">
          Free plan ·{" "}
          <span className={pct >= 80 ? "text-red-500" : "text-app-muted"}>
            {used.toLocaleString()} of {status.limit.toLocaleString()} AI
            carousels used this month
          </span>
        </p>
        <Link
          href="/pricing"
          className="inline-flex items-center gap-1 rounded-lg bg-[#D7FF3F] px-3 py-1.5 text-[12px] font-bold text-[#0E1014] transition hover:bg-[#E4FF7A]"
        >
          Upgrade <ArrowRight size={12} />
        </Link>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-app-soft">
        <div
          className={`h-full rounded-full transition-all ${
            pct >= 80 ? "bg-red-500" : "bg-[#D7FF3F]"
          }`}
          style={{ width: `${Math.max(pct, 3)}%` }}
        />
      </div>
    </div>
  );
}
"use client";

import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { PLAN_LABELS } from "@/lib/plan";
import { useLivePlanStatus } from "@/lib/plan-store";

/** Plan + live AI-credit strip at the top of the workspace. */
export function PlanBar() {
  const { status, failed } = useLivePlanStatus();

  if (failed) return null;

  if (!status) {
    return (
      <div className="mt-6 flex h-11 items-center justify-center rounded-2xl border border-app-border bg-app-panel text-app-faint">
        <Loader2 size={14} className="mr-2 animate-spin" />
        Checking your plan…
      </div>
    );
  }

  const pctRemaining =
    status.limit > 0
      ? Math.max(0, Math.min(100, Math.round((status.remaining / status.limit) * 100)))
      : 0;
  const low =
    status.remaining === 0 ||
    status.remaining <= Math.max(1, Math.ceil(status.limit * 0.1));
  const isPaid = status.subscriptionActive;

  return (
    <div
      className={`mt-6 rounded-2xl border bg-app-panel px-4 py-3.5 ${
        isPaid ? "border-[#D7FF3F]/50" : "border-app-border"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12.5px] font-semibold text-app-text">
          <span
            className={`mr-1.5 inline-block h-2 w-2 rounded-full ${
              isPaid ? "bg-[#D7FF3F]" : "bg-app-faint"
            }`}
          />
          {PLAN_LABELS[status.plan]} ·{" "}
          <span className={low ? "text-red-500" : "text-app-muted"}>
            {status.remaining.toLocaleString()} of {status.limit.toLocaleString()}{" "}
            AI credits left this month
          </span>
          {status.plan === "lifetime" && (
            <span className="text-app-muted"> · no renewals</span>
          )}
        </p>
        {isPaid ? (
          <Link
            href="/api/billing/portal"
            className="text-[12px] font-semibold text-app-muted transition hover:text-app-text"
          >
            Manage subscription →
          </Link>
        ) : (
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1 rounded-lg bg-[#D7FF3F] px-3 py-1.5 text-[12px] font-bold text-[#0E1014] transition hover:bg-[#E4FF7A]"
          >
            Upgrade <ArrowRight size={12} />
          </Link>
        )}
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-app-soft">
        <div
          className={`h-full rounded-full transition-all ${
            low ? "bg-red-500" : "bg-[#D7FF3F]"
          }`}
          style={{ width: `${status.remaining === 0 ? 0 : Math.max(pctRemaining, 3)}%` }}
        />
      </div>
      <p className="mt-1.5 text-[11px] text-app-faint">
        {status.remaining === 0
          ? isPaid
            ? "You've used all AI credits for this month."
            : "You've used all AI credits for this month — resets on the 1st, or upgrade for more."
          : `${status.used.toLocaleString()} used this month — credits reset on the 1st.`}
      </p>
    </div>
  );
}

"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { PLAN_LABELS } from "@/lib/plan";
import { useLivePlanStatus } from "@/lib/plan-store";

/**
 * Compact live AI-credit pill for the editor header. Updates immediately after
 * each generation/rewrite and on tab focus.
 */
export function CreditBadge({ className = "" }: { className?: string }) {
  const { status, failed } = useLivePlanStatus();
  if (failed) return null;

  const out = Boolean(status && status.totalRemaining <= 0);
  const low =
    out ||
    Boolean(
      status &&
        status.totalRemaining <= Math.max(1, Math.ceil(status.limit * 0.1))
    );
  const title = status
    ? `${PLAN_LABELS[status.plan]} · ${status.totalRemaining.toLocaleString()} AI credits left${
        status.lifetimeCredits > 0
          ? ` (${status.lifetimeCredits.toLocaleString()} lifetime pool)`
          : status.topupCredits > 0
            ? ` (${status.remaining.toLocaleString()}/${status.limit.toLocaleString()} monthly + ${status.topupCredits.toLocaleString()} top-up)`
            : ` (${status.remaining.toLocaleString()} of ${status.limit.toLocaleString()} monthly)`
      }`
    : "AI credits";

  const showTotal =
    status && (status.lifetimeCredits > 0 || status.topupCredits > 0);

  return (
    <Link
      href="/pricing"
      title={title}
      aria-label={title}
      className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-[11.5px] font-semibold tabular-nums transition ${
        out
          ? "border-red-500/40 bg-red-500/10 text-red-500 hover:bg-red-500/15"
          : low
            ? "border-red-500/30 bg-app-panel text-app-text hover:bg-app-hover"
            : "border-app-border bg-app-panel text-app-text hover:bg-app-hover"
      } ${className}`}
    >
      <Sparkles
        size={13}
        className={low ? "text-red-500" : "text-app-muted"}
      />
      <span>
        {status
          ? showTotal
            ? status.totalRemaining.toLocaleString()
            : `${status.remaining.toLocaleString()}/${status.limit.toLocaleString()}`
          : "…"}
      </span>
      <span className="hidden text-app-muted xl:inline">
        {out || showTotal ? "credits left" : "credits"}
      </span>
    </Link>
  );
}

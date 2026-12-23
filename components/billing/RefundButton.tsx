"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

/**
 * Self-service 7-day money-back refund button for the current plan. Shows an
 * inline confirmation step because the refund immediately cancels the plan.
 */
export function RefundButton({ planLabel }: { planLabel: string }) {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function requestRefund() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/refund", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        pending?: boolean;
        message?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.message ?? "Couldn't process the refund. Try again.");
      }
      setMessage(data.message ?? "Refund issued.");
      setConfirming(false);
      // Refresh so the plan card reflects Free immediately. A pending refund
      // keeps the plan until Dodo confirms it via webhook, so don't reload.
      if (!data.pending) {
        window.setTimeout(() => window.location.reload(), 1200);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't process the refund.");
      setLoading(false);
    }
  }

  if (message) {
    return (
      <p className="rounded-lg border border-[#D7FF3F]/40 bg-[#D7FF3F]/10 px-3 py-2 text-center text-[11.5px] font-medium leading-snug text-app-text">
        {message}
      </p>
    );
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-app-border px-4 text-[12.5px] font-semibold text-app-text transition hover:bg-app-hover"
      >
        Request 7-day refund
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-app-border bg-app-soft p-3">
      <p className="text-center text-[11.5px] leading-snug text-app-muted">
        Refund your {planLabel}? Your plan is cancelled immediately and your
        account returns to Free.
      </p>
      <div className="mt-2.5 flex gap-2">
        <button
          type="button"
          disabled={loading}
          onClick={requestRefund}
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0E1014] px-3 text-[12px] font-bold text-white transition hover:bg-[#232730] disabled:opacity-50"
        >
          {loading && <Loader2 size={13} className="animate-spin" />}
          {loading ? "Refunding…" : "Confirm refund"}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => {
            setConfirming(false);
            setError(null);
          }}
          className="inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-app-border bg-app-panel px-3 text-[12px] font-semibold text-app-text transition hover:bg-app-hover disabled:opacity-50"
        >
          Keep plan
        </button>
      </div>
      {error && (
        <p className="mt-2 text-center text-[11.5px] leading-snug text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

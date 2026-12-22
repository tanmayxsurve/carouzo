"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { Loader2 } from "lucide-react";
import type { PaidPlan } from "@/lib/server/dodo";
import type { TopupPackId } from "@/lib/plan";

/**
 * Shared "buy this" button: when signed in it creates a Dodo checkout session
 * for the given payload and redirects; when signed out it sends the visitor to
 * sign-in.
 */
function CheckoutButton({
  body,
  label,
  signedOutLabel,
}: {
  body: { plan: PaidPlan } | { topup: TopupPackId };
  label: string;
  signedOutLabel: string;
}) {
  const { isLoaded, isSignedIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isLoaded) {
    return <div className="h-11 rounded-xl bg-app-soft" aria-hidden />;
  }

  async function checkout() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        message?: string;
      };
      if (!res.ok || !data.url) {
        throw new Error(data.message ?? "Couldn't start checkout. Try again.");
      }
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't start checkout.");
      setLoading(false);
    }
  }

  if (!isSignedIn) {
    return (
      <Link
        href="/sign-in?redirect_url=%2Fpricing"
        className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#0E1014] px-4 text-[13.5px] font-bold text-white transition hover:bg-[#232730]"
      >
        {signedOutLabel}
      </Link>
    );
  }

  return (
    <div>
      <button
        type="button"
        disabled={loading}
        onClick={checkout}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0E1014] px-4 text-[13.5px] font-bold text-white transition hover:bg-[#232730] disabled:opacity-50"
      >
        {loading && <Loader2 size={15} className="animate-spin" />}
        {loading ? "Opening checkout…" : label}
      </button>
      {error && (
        <p className="mt-2 text-[12px] leading-snug text-red-500">{error}</p>
      )}
    </div>
  );
}

export function UpgradeButton({
  plan,
  label,
}: {
  plan: PaidPlan;
  label: string;
}) {
  return (
    <CheckoutButton
      body={{ plan }}
      label={label}
      signedOutLabel="Sign in to upgrade"
    />
  );
}

export function TopupButton({
  pack,
  label,
}: {
  pack: TopupPackId;
  label: string;
}) {
  return (
    <CheckoutButton
      body={{ topup: pack }}
      label={label}
      signedOutLabel="Sign in to top up"
    />
  );
}

/** Link to the Dodo customer portal (server route redirects). */
export function ManageSubscriptionLink() {
  return (
    <a
      href="/api/billing/portal"
      className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-app-border px-4 text-[13.5px] font-semibold text-app-text transition hover:bg-app-hover"
    >
      Manage subscription
    </a>
  );
}

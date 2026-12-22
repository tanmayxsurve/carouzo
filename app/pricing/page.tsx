import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  ManageSubscriptionLink,
  UpgradeButton,
} from "@/components/billing/UpgradeButton";
import { clerkConfigured } from "@/lib/server/auth";
import { dodoConfigured, proPriceText } from "@/lib/server/dodo";
import { getSubscriptionForUser } from "@/lib/server/data";
import { getBindings } from "@/lib/server/cloudflare";
import { auth } from "@clerk/nextjs/server";

export const metadata: Metadata = {
  title: "Pricing — Carouzo",
  description:
    "Free AI carousel maker with a Pro plan for creators. Compare plans and pick what fits your posting cadence.",
};

const FREE_FEATURES = [
  "30 AI carousels / month",
  "All 7 templates & 8 palettes",
  "Brand kit (name, handle, logo)",
  "PNG zip & PDF export",
  "Cloud saving + sync",
];

const PRO_FEATURES = [
  "2,000 AI carousels / month",
  "Everything in Free",
  "Priority generation speed",
  "Early access to new templates",
  "Supports independent creators",
];

export default async function PricingPage() {
  const authEnabled = clerkConfigured();
  const billingConfigured = dodoConfigured();

  let planRow: Awaited<ReturnType<typeof getSubscriptionForUser>> | null = null;
  if (authEnabled) {
    try {
      const { userId } = await auth();
      const { DB } = await getBindings();
      if (userId && DB) planRow = await getSubscriptionForUser(DB, userId);
    } catch {
      // Not signed in or bindings unavailable — treat as free.
    }
  }
  const onPro =
    planRow?.status === "active" || planRow?.status === "past_due";

  return (
    <div className="min-h-screen bg-app-bg">
      <header className="flex h-16 items-center justify-between px-5 sm:px-8">
        <Link href="/" className="text-app-text">
          <Logo size={28} />
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/editor/new"
            className="rounded-xl border border-app-border bg-app-panel px-3.5 py-2 text-[12.5px] font-semibold text-app-text transition hover:bg-app-hover"
          >
            Open the editor
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 pb-20 pt-14">
        <div className="text-center">
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-app-text">
            Simple pricing
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[14.5px] leading-relaxed text-app-muted">
            Start free — no card required. Upgrade when you need more room to
            create.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {/* Free */}
          <div className="flex flex-col rounded-2xl border border-app-border bg-app-panel p-6">
            <h2 className="font-display text-lg font-bold text-app-text">Free</h2>
            <p className="mt-1 text-[13px] text-app-muted">
              For trying Carouzo
            </p>
            <p className="mt-4 font-display text-3xl font-extrabold text-app-text">
              $0
              <span className="text-[13px] font-medium text-app-faint">/month</span>
            </p>
            <ul className="mt-6 flex-1 space-y-2.5">
              {FREE_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2 text-[13px] text-app-text">
                  <Check size={15} className="mt-0.5 shrink-0 text-[#D7FF3F]" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <Link
                href="/editor/new"
                className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-app-border px-4 text-[13.5px] font-semibold text-app-text transition hover:bg-app-hover"
              >
                Start free
              </Link>
            </div>
          </div>

          {/* Pro */}
          <div className="relative flex flex-col rounded-2xl border border-[#D7FF3F]/60 bg-app-panel p-6 shadow-[0_0_0_1px_rgba(215,255,63,0.15),0_12px_40px_-12px_rgba(215,255,63,0.15)]">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#D7FF3F] px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#0E1014]">
              Popular
            </span>
            <h2 className="font-display text-lg font-bold text-app-text">Pro</h2>
            <p className="mt-1 text-[13px] text-app-muted">For daily creators</p>
            <p className="mt-4 font-display text-3xl font-extrabold text-app-text">
              {proPriceText()}
              <span className="text-[13px] font-medium text-app-faint">/month</span>
            </p>
            <ul className="mt-6 flex-1 space-y-2.5">
              {PRO_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2 text-[13px] text-app-text">
                  <Check size={15} className="mt-0.5 shrink-0 text-[#D7FF3F]" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-7 space-y-2">
              {onPro ? (
                <ManageSubscriptionLink />
              ) : billingConfigured && authEnabled ? (
                <UpgradeButton plan="pro" />
              ) : (
                <div>
                  <Link
                    href={authEnabled ? "/sign-in?redirect_url=%2Fpricing" : "/sign-in?redirect_url=%2Fpricing"}
                    className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#0E1014] px-4 text-[13.5px] font-bold text-white transition hover:bg-[#232730]"
                  >
                    Sign in to upgrade
                  </Link>
                  <p className="mt-2 text-center text-[11.5px] text-app-faint">
                    {billingConfigured
                      ? "Accounts are needed for billing — they're coming with the domain launch."
                      : "Payments will open once billing is enabled."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="mt-14 text-center text-[12px] leading-relaxed text-app-faint">
          All plans include PNG zip &amp; PDF export. Prices in USD via Dodo
          Payments (Merchant of Record) — local taxes &amp; VAT handled for you.
          <br />
          <Link href="/terms" className="underline underline-offset-2 hover:text-app-text">
            Terms
          </Link>
          {" · "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-app-text">
            Privacy
          </Link>
        </p>
      </main>
    </div>
  );
}
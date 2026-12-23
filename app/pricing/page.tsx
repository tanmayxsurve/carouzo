import type { Metadata } from "next";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  ManageSubscriptionLink,
  TopupButton,
  UpgradeButton,
} from "@/components/billing/UpgradeButton";
import { RefundButton } from "@/components/billing/RefundButton";
import { clerkConfigured, getCurrentUserId } from "@/lib/server/auth";
import {
  dodoConfigured,
  dodoEnvironment,
  lifetimePriceText,
  monthlyPriceText,
  topupProductId,
  yearlyPriceText,
  type PaidPlan,
} from "@/lib/server/dodo";
import { getPlanStatus } from "@/lib/server/data";
import {
  getRefundEligibility,
  type RefundEligibility,
} from "@/lib/server/refunds";
import { getBindings } from "@/lib/server/cloudflare";
import { PLAN_LABELS, TOPUP_PACKS, type PlanStatus, type TopupPack } from "@/lib/plan";

export const metadata: Metadata = {
  title: "Pricing — Carouzo",
  description:
    "Free AI carousel maker with affordable paid plans. Pick Monthly, Yearly or Lifetime — every plan unlocks the full editor and watermark-free export. Top up extra AI credits anytime.",
};

const FREE_FEATURES = [
  "30 AI credits / month",
  "All 7 templates & 8 palettes",
  "Brand kit (name, handle, logo)",
  "PNG zip & PDF export",
  "Cloud saving + sync",
];

const PAID_FEATURES = [
  "Everything in Free",
  "2,000 AI credits / month",
  "Priority generation speed",
  "Early access to new templates",
  "Supports independent creators",
];

type PaidCard = {
  plan: PaidPlan;
  name: string;
  price: string;
  period: string;
  sub: string;
  badge?: string;
  highlight?: boolean;
};

export default async function PricingPage() {
  const authEnabled = clerkConfigured();
  const billingConfigured = dodoConfigured();

  let planStatus: PlanStatus | null = null;
  let refundInfo: RefundEligibility | null = null;
  const userId = authEnabled ? await getCurrentUserId() : null;
  if (userId) {
    try {
      const { DB } = await getBindings();
      if (DB) {
        planStatus = await getPlanStatus(DB, userId);
        if (planStatus.subscriptionActive && planStatus.plan !== "free") {
          refundInfo = await getRefundEligibility(DB, userId);
        }
      }
    } catch {
      // Bindings unavailable — treat as free.
    }
  }
  const currentPlan: PaidPlan | null =
    planStatus?.subscriptionActive && planStatus.plan !== "free"
      ? planStatus.plan
      : null;
  const recurringCurrent: "monthly" | "yearly" | null =
    currentPlan === "monthly" || currentPlan === "yearly" ? currentPlan : null;
  const availableTopups: TopupPack[] = TOPUP_PACKS.filter((p) =>
    Boolean(topupProductId(p.id))
  );

  const plans: PaidCard[] = [
    {
      plan: "monthly",
      name: "Monthly",
      price: monthlyPriceText(),
      period: "Billed monthly",
      sub: "Try it out, cancel anytime",
    },
    {
      plan: "yearly",
      name: "Yearly",
      price: yearlyPriceText(),
      period: "Billed yearly",
      sub: "For creators who post every week",
      badge: "Save ~18%",
    },
    {
      plan: "lifetime",
      name: "Lifetime",
      price: lifetimePriceText(),
      period: "Pay once, keep forever",
      sub: "Every future feature & template",
      badge: "Best value",
      highlight: true,
    },
  ];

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

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-14">
        <div className="text-center">
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-app-text">
            Simple pricing
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[14.5px] leading-relaxed text-app-muted">
            Start free — no card required. Every paid plan unlocks the full
            editor, every template and watermark-free export.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {/* Free */}
          <div className="flex flex-col rounded-2xl border border-app-border bg-app-panel p-6">
            <h2 className="font-display text-lg font-bold text-app-text">Free</h2>
            <p className="mt-1 text-[13px] text-app-muted">For trying Carouzo</p>
            <p className="mt-4 font-display text-3xl font-extrabold text-app-text">
              $0<span className="text-[13px] font-medium text-app-faint">/month</span>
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

          {/* Paid plans */}
          {plans.map((p) => {
            const isCurrent = currentPlan === p.plan;
            const isLifetime = p.plan === "lifetime";
            const includedInLifetime = currentPlan === "lifetime" && !isCurrent;
            const lockedRecurring =
              recurringCurrent !== null && !isCurrent && !isLifetime;
            const isLifetimeUpgrade = isLifetime && recurringCurrent !== null;
            return (
              <div
                key={p.plan}
                className={`relative flex flex-col rounded-2xl border bg-app-panel p-6 ${
                  p.highlight
                    ? "border-[#D7FF3F]/60 shadow-[0_0_0_1px_rgba(215,255,63,0.15),0_12px_40px_-12px_rgba(215,255,63,0.15)]"
                    : "border-app-border"
                }`}
              >
                {p.badge && (
                  <span
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider ${
                      p.highlight
                        ? "bg-[#D7FF3F] text-[#0E1014]"
                        : "bg-app-ink text-app-ink-fg"
                    }`}
                  >
                    {p.badge}
                  </span>
                )}
                <h2 className="font-display text-lg font-bold text-app-text">{p.name}</h2>
                <p className="mt-1 text-[13px] text-app-muted">{p.sub}</p>
                <p className="mt-4 font-display text-[26px] font-extrabold leading-tight text-app-text">
                  {p.price}
                  <span className="ml-1 text-[12.5px] font-medium text-app-faint">
                    {p.period}
                  </span>
                </p>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {PAID_FEATURES.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-[13px] text-app-text">
                      <Check size={15} className="mt-0.5 shrink-0 text-[#D7FF3F]" />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 space-y-2">
                  {isCurrent ? (
                    isLifetime ? (
                      <div className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-[#D7FF3F]/50 bg-[#D7FF3F]/10 px-4 text-[13px] font-semibold text-app-text">
                        <Check size={15} className="text-[#D7FF3F]" />
                        Current plan — yours forever
                      </div>
                    ) : (
                      <ManageSubscriptionLink />
                    )
                  ) : includedInLifetime ? (
                    <div className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-app-border px-4 text-[13px] font-medium text-app-faint">
                      Included with Lifetime
                    </div>
                  ) : lockedRecurring ? (
                    <div className="space-y-1.5">
                      <div className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-app-border px-4 text-[13px] font-medium text-app-faint">
                        {PLAN_LABELS[recurringCurrent].replace(" plan", "")} active
                      </div>
                      <p className="text-center text-[11.5px] leading-snug text-app-faint">
                        Manage billing to change recurring plans.
                      </p>
                    </div>
                  ) : billingConfigured && authEnabled ? (
                    <>
                      <UpgradeButton
                        plan={p.plan}
                        label={isLifetimeUpgrade ? "Upgrade to Lifetime" : `Get ${p.name}`}
                      />
                      {isLifetimeUpgrade && recurringCurrent && (
                        <p className="text-center text-[11.5px] leading-snug text-app-muted">
                          Cancels your {PLAN_LABELS[recurringCurrent]} so
                          you&apos;re not billed again — you keep Lifetime
                          forever.
                        </p>
                      )}
                    </>
                  ) : (
                    <div>
                      <Link
                        href="/sign-in?redirect_url=%2Fpricing"
                        className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#0E1014] px-4 text-[13.5px] font-bold text-white transition hover:bg-[#232730]"
                      >
                        <Sparkles size={14} className="text-[#D7FF3F]" />
                        Get {p.name}
                      </Link>
                      <p className="mt-2 text-center text-[11.5px] text-app-faint">
                        {billingConfigured
                          ? "Sign in to upgrade — accounts are live."
                          : "Payments will open once billing is enabled."}
                      </p>
                    </div>
                  )}
                  {isCurrent &&
                    refundInfo &&
                    refundInfo.plan === p.plan &&
                    (refundInfo.eligible ? (
                      <div className="space-y-2 border-t border-app-border pt-3">
                        <p className="text-center text-[11px] leading-snug text-app-muted">
                          7-day money-back guarantee ·{" "}
                          {refundInfo.usedSince.toLocaleString()} of{" "}
                          {refundInfo.usageCap.toLocaleString()} credits used
                          since purchase
                        </p>
                        <RefundButton planLabel={p.name} />
                      </div>
                    ) : refundInfo.reason === "usage_limit" ||
                      refundInfo.reason === "window_expired" ? (
                      <p className="border-t border-app-border pt-3 text-center text-[11px] leading-snug text-app-faint">
                        {refundInfo.message}
                      </p>
                    ) : null)}
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-5 text-center text-[12px] text-app-faint">
          Every plan purchase includes a 7-day money-back guarantee (up to 10%
          of monthly credits used).{" "}
          <Link
            href="/refund-policy"
            className="underline underline-offset-2 hover:text-app-text"
          >
            Read the refund policy
          </Link>
        </p>

        {billingConfigured && availableTopups.length > 0 && (
          <section id="topups" className="mt-16 scroll-mt-24">
            <div className="text-center">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-app-text">
                Need more AI credits?
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-[13.5px] leading-relaxed text-app-muted">
                Top up when you run out before your monthly credits reset.
                Top-up credits stack on top of your plan, never expire, and are
                used after your monthly credits.
              </p>
              {planStatus && planStatus.topupCredits > 0 && (
                <p className="mx-auto mt-4 w-fit rounded-full border border-app-border bg-app-soft px-3.5 py-1.5 text-[12px] font-semibold text-app-text">
                  Your top-up balance:{" "}
                  {planStatus.topupCredits.toLocaleString()} credits
                </p>
              )}
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {availableTopups.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col rounded-2xl border border-app-border bg-app-panel p-5"
                >
                  <p className="text-[11.5px] font-semibold uppercase tracking-[0.13em] text-app-muted">
                    {p.name}
                  </p>
                  <p className="mt-2 font-display text-[30px] font-extrabold leading-tight text-app-text">
                    {p.credits.toLocaleString()}{" "}
                    <span className="text-[13px] font-semibold text-app-muted">
                      AI credits
                    </span>
                  </p>
                  <p className="mt-1 text-[12.5px] text-app-muted">{p.sub}</p>
                  <p className="mt-4 font-display text-xl font-bold text-app-text">
                    {p.price}{" "}
                    <span className="text-[12px] font-medium text-app-faint">
                      one-time
                    </span>
                  </p>
                  <div className="mt-5">
                    <TopupButton pack={p.id} label="Top up" />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-center text-[11.5px] text-app-faint">
              Top-up credits never expire · non-refundable · no subscription
              required.
            </p>
          </section>
        )}

        {billingConfigured && dodoEnvironment() === "test_mode" && (
          <p className="mx-auto mt-10 w-fit rounded-full border border-app-border bg-app-soft px-3.5 py-1.5 text-center text-[11.5px] font-semibold text-app-muted">
            Test mode — payments are simulated, no real charges.
          </p>
        )}
        <p className="mt-12 text-center text-[12.5px] text-app-muted">
          {currentPlan
            ? `You're on the ${currentPlan} plan. `
            : "Free forever, cancel anytime. "}
          Prices in USD via Dodo Payments (Merchant of Record) — local taxes &amp;
          VAT handled for you. Lifetime pays once, never expires. Plan
          purchases include a 7-day money-back guarantee (up to 10% of monthly
          credits used).
        </p>
        <p className="mt-2 text-center text-[12px] leading-relaxed text-app-faint">
          <Link href="/terms" className="underline underline-offset-2 hover:text-app-text">
            Terms
          </Link>
          {" · "}
          <Link href="/refund-policy" className="underline underline-offset-2 hover:text-app-text">
            Refund policy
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

import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Refund policy — Carouzo" };

const sections = [
  {
    h: "7-day money-back guarantee",
    p: [
      "New Monthly, Yearly and Lifetime plan purchases can be refunded in full within 7 days of the payment date, provided you have used no more than 10% of the plan's monthly AI credits since that purchase (200 of the 2,000 monthly credits on paid plans).",
      "The same 7-day window applies to plan renewal payments. Refund eligibility is based on the most recent plan payment and the AI credits used since that payment.",
    ],
  },
  {
    h: "How to request a refund",
    p: [
      "Refunds are handled manually. Email support@carouzo.site from the email address on your Carouzo account, include your Dodo payment receipt or payment ID, and tell us which plan you purchased.",
      "We review each request against the 7-day window and 10% usage cap above. Approved refunds cancel your plan immediately, return your account to the Free plan, and stop any recurring subscription from renewing. You do not keep access to paid features after a refund is issued.",
      "If your request is outside the 7-day window or above the usage cap, we may still review it manually, but approval isn't guaranteed.",
    ],
  },
  {
    h: "Cancellations without a refund",
    p: [
      "You can cancel a Monthly or Yearly subscription at any time without requesting a refund. Your plan stays active until the end of the period you have already paid for and will not renew.",
      "Unused monthly AI credits expire at the end of that paid period. Purchased top-up credits remain in your account and never expire.",
    ],
  },
  {
    h: "Top-up credit packs",
    p: [
      "One-time AI credit top-up packs are non-refundable once purchased. If a top-up payment is refunded by our team or by Dodo Payments, the corresponding credits are removed from your top-up balance.",
    ],
  },
  {
    h: "How refunds are paid",
    p: [
      "Payments and refunds are processed by Dodo Payments, our Merchant of Record. Approved refunds are returned to the original payment method; your bank or card issuer controls how long the funds take to appear.",
      "We may decline repeated refund requests or requests that appear to abuse the guarantee.",
    ],
  },
  {
    h: "Changes",
    p: [
      "We may update this policy as the product changes. The policy in effect at the time of your purchase applies to that purchase.",
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <main className="mx-auto min-h-screen max-w-2xl bg-app-bg px-5 pb-20 pt-10 text-app-text">
      <header className="mb-10 flex items-center justify-between">
        <Link href="/" className="text-app-text">
          <Logo size={28} />
        </Link>
        <Link
          href="/pricing"
          className="text-[13px] font-semibold text-app-muted hover:text-app-text"
        >
          ← Pricing
        </Link>
      </header>
      <h1 className="font-display text-3xl font-extrabold">Refund policy</h1>
      <p className="mt-2 text-[12.5px] text-app-faint">Last updated: December 2026</p>
      <p className="mt-4 text-[13px] text-app-muted">
        Refund requests:{" "}
        <a
          href="mailto:support@carouzo.site"
          className="font-semibold text-app-text underline underline-offset-2"
        >
          support@carouzo.site
        </a>
      </p>
      {sections.map((s) => (
        <section key={s.h} className="mt-8">
          <h2 className="font-display text-lg font-bold">{s.h}</h2>
          {s.p.map((par) => (
            <p key={par} className="mt-2 text-[14px] leading-relaxed text-app-muted">
              {par}
            </p>
          ))}
        </section>
      ))}
      <p className="mt-10 text-[12.5px] text-app-muted">
        See also{" "}
        <Link href="/terms" className="underline underline-offset-2 hover:text-app-text">
          Terms of service
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-app-text">
          Privacy policy
        </Link>
        .
      </p>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Refund policy — Carouzo" };

const sections = [
  {
    h: "All sales are final",
    p: [
      "All Carouzo purchases are final and non-refundable. This applies to Monthly, Yearly and Lifetime plans and to one-time AI credit top-up packs. We do not offer refunds for unused time, unused credits, or change of mind.",
    ],
  },
  {
    h: "Cancellations",
    p: [
      "You can cancel a Monthly or Yearly subscription at any time from the billing portal. Cancelling stops future renewals; it does not refund any payment already made. Your plan stays active until the end of the period you have already paid for.",
      "Unused monthly AI credits expire at the end of that paid period. Purchased top-up credits remain in your account and never expire.",
    ],
  },
  {
    h: "Top-up credit packs",
    p: [
      "One-time AI credit top-up packs are non-refundable once purchased. If a top-up payment is reversed or refunded by Dodo Payments, the corresponding credits are removed from your top-up balance.",
    ],
  },
  {
    h: "Payments & billing",
    p: [
      "Payments are processed by Dodo Payments, our Merchant of Record. If you believe you were charged in error, contact support@carouzo.site from the email address on your account and include your Dodo payment ID or receipt.",
      "If a payment is reversed by Dodo Payments or your card issuer (for example through a chargeback), the related paid plan access and credits are removed.",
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
        All sales are final — no refunds. Billing questions:{" "}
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

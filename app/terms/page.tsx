import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Terms of service — Carouzo" };

const sections = [
  {
    h: "The service",
    p: [
      "Carouzo is an AI carousel maker. You retain ownership of the content you create with it, including the carousels, brand kits and images you upload.",
    ],
  },
  {
    h: "Your content",
    p: [
      "You're responsible for the content you generate and publish. Don't use the service for anything unlawful, misleading, or that infringes someone else's rights. AI-generated copy is a starting point — check it before posting.",
    ],
  },
  {
    h: "Fair use",
    p: [
      "The free plan includes a monthly allowance of AI generations. Automated scraping, bulk abuse or anything that endangers the stability of the service isn't allowed and may revoke access.",
    ],
  },
  {
    h: "No refunds & cancellations",
    p: [
      "All purchases are final and non-refundable. Monthly, Yearly and Lifetime plans and one-time AI credit top-up packs cannot be refunded for unused time, unused credits, or change of mind.",
      "You can cancel a Monthly or Yearly subscription at any time in the billing portal. Cancelling stops future renewals; you keep access until the end of the period you have already paid for. Unused monthly credits expire at the end of that period, while purchased top-up credits remain in your account and never expire.",
      "Payments are processed by Dodo Payments, our Merchant of Record. If you believe you were charged in error, contact support@carouzo.site from the email address on your account.",
    ],
  },
  {
    h: "No warranty",
    p: [
      "The service is provided \"as is\" without warranties of any kind. We work hard to keep it available, but we can't guarantee uninterrupted uptime or that generated content will be error-free.",
    ],
  },
  {
    h: "Changes & termination",
    p: [
      "We may change the terms as the product evolves. We may suspend accounts that break these terms or the law.",
    ],
  },
];

export default function TermsPage() {
  return (
    <main className="mx-auto min-h-screen max-w-2xl bg-app-bg px-5 pb-20 pt-10 text-app-text">
      <header className="mb-10 flex items-center justify-between">
        <Link href="/" className="text-app-text">
          <Logo size={28} />
        </Link>
        <Link href="/" className="text-[13px] font-semibold text-app-muted hover:text-app-text">
          ← Back
        </Link>
      </header>
      <h1 className="font-display text-3xl font-extrabold">Terms of service</h1>
      <p className="mt-2 text-[12.5px] text-app-faint">Last updated: December 2026</p>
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
        <Link href="/refund-policy" className="underline underline-offset-2 hover:text-app-text">
          Refund policy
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
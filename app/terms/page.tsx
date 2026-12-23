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
    h: "Refunds & cancellations",
    p: [
      "New Monthly, Yearly and Lifetime plan purchases are covered by a 7-day money-back guarantee when no more than 10% of the plan's monthly AI credits have been used since the payment (200 of 2,000 credits on paid plans). To request a refund, email support@carouzo.site from the email address on your account with your payment receipt or payment ID — refunds are reviewed and processed manually.",
      "Approved refunds cancel the plan immediately and return the account to the Free plan. Top-up credit packs are non-refundable, and credits already consumed are not refundable. Refunds are processed through Dodo Payments, our Merchant of Record, back to the original payment method.",
      "Cancelling a subscription without requesting a refund stops future renewals; you keep access until the end of the paid period. Unused monthly credits expire at the end of that period, while purchased top-up credits remain in your account.",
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
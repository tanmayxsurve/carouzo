import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Privacy policy — Carouzo" };

const sections = [
  {
    h: "What we collect",
    p: [
      "Account data you provide when signing up through Clerk, such as your name and email address.",
      "Content you create in the app: carousels, brand kits and uploaded images. In local mode (no Clerk configured) everything stays in your browser's storage.",
      "Basic usage data needed to run the service, including monthly generation counts and standard server logs (IP address, user agent).",
    ],
  },
  {
    h: "How we use it",
    p: [
      "To provide the service: store your carousels, sync them across devices, run AI generation, and serve your uploaded images.",
      "To protect the service: rate limiting and abuse prevention.",
    ],
  },
  {
    h: "What we don't do",
    p: [
      "We don't sell your personal data, and we don't use your carousels to train models.",
    ],
  },
  {
    h: "Where it lives",
    p: [
      "Data is stored on Cloudflare infrastructure (Workers, D1 database, R2 object storage) and authentication is handled by Clerk. Third-party services process data only to deliver their part of the product (e.g. Google Gemini for generation, Unsplash for stock photo search).",
    ],
  },
  {
    h: "Deleting your data",
    p: [
      "Delete individual carousels from the editor. To delete your account and all associated data, contact us with the email address you signed up with.",
    ],
  },
  {
    h: "Changes",
    p: [
      "We may update this policy as the product grows; material changes will be announced in the app.",
    ],
  },
];

export default function PrivacyPage() {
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
      <h1 className="font-display text-3xl font-extrabold">Privacy policy</h1>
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
    </main>
  );
}
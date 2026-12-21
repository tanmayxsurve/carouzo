import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-app-bg px-6 text-center">
      <Logo size={36} />
      <h1 className="font-display text-3xl font-extrabold text-app-text">
        404
      </h1>
      <p className="max-w-md text-[13.5px] leading-relaxed text-app-muted">
        This page doesn&apos;t exist, or the carousel you&apos;re looking for
        was moved or deleted.
      </p>
      <Link
        href="/"
        className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-[#D7FF3F] px-4 py-2 text-[13px] font-bold text-[#0E1014] transition hover:bg-[#E4FF7A]"
      >
        Back to Carouzo
      </Link>
    </div>
  );
}
import { SignIn } from "@clerk/nextjs";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-app-bg">
      <header className="flex h-16 items-center justify-between px-5 sm:px-8">
        <Link href="/" className="text-app-text">
          <Logo size={28} />
        </Link>
        <ThemeToggle />
      </header>
      <main className="flex flex-col items-center px-5 pb-16 pt-4">
        <Suspense fallback={<div className="h-[360px] w-full max-w-[400px]" />}>
          <SignIn fallbackRedirectUrl="/editor" />
        </Suspense>
      </main>
    </div>
  );
}

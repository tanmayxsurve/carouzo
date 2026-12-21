"use client";

import Link from "next/link";
import { useAuth, UserButton } from "@clerk/nextjs";
import { useAppConfig } from "./AppConfig";

/** Sign in / sign up links when signed out, avatar menu when signed in. */
export function AuthNav() {
  const { authEnabled } = useAppConfig();
  if (!authEnabled) return null;
  return <ClerkAuthNav />;
}

function ClerkAuthNav() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) {
    return <div className="h-9 w-20 rounded-xl bg-app-soft" aria-hidden />;
  }
  if (isSignedIn) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/editor"
          className="hidden rounded-xl border border-app-border bg-app-panel px-3 py-2 text-[12.5px] font-semibold text-app-text transition hover:bg-app-hover sm:inline-block"
        >
          My carousels
        </Link>
        <UserButton />
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1.5">
      <Link
        href="/sign-in"
        className="rounded-xl px-3 py-2 text-[12.5px] font-semibold text-app-muted transition hover:bg-app-hover hover:text-app-text"
      >
        Sign in
      </Link>
      <Link
        href="/sign-up"
        className="rounded-xl border border-app-border bg-app-panel px-3 py-2 text-[12.5px] font-semibold text-app-text transition hover:bg-app-hover"
      >
        Sign up
      </Link>
    </div>
  );
}

/** Just the Clerk avatar menu, used in editor and generate headers. */
export function AuthUserButton() {
  const { authEnabled } = useAppConfig();
  if (!authEnabled) return null;
  return <ClerkUserButton />;
}

function ClerkUserButton() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded || !isSignedIn) return null;
  return <UserButton />;
}

import { auth } from "@clerk/nextjs/server";

export function clerkConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  );
}

/**
 * Resolves the signed-in Clerk user id.
 *
 * - With Clerk configured: returns the session's user id.
 * - Without Clerk (anonymous mode): returns "local-dev" so generation and
 *   stock search still work with no accounts (e.g. interim workers.dev
 *   deployment before a domain / Clerk production exist). The D1/R2 cloud
 *   APIs are blocked separately in `requireUserAndDb`.
 * - Local dev: CAROUZO_DEV_USER overrides everything for testing without a
 *   browser session (never set it in production).
 */
export async function getCurrentUserId(): Promise<string | null> {
  if (process.env.NODE_ENV !== "production" && process.env.CAROUZO_DEV_USER) {
    return process.env.CAROUZO_DEV_USER;
  }
  if (!clerkConfigured()) {
    return "local-dev";
  }
  try {
    const { userId } = await auth();
    return userId ?? null;
  } catch (err) {
    console.error("Clerk auth failed:", err);
    return null;
  }
}

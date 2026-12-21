import { auth } from "@clerk/nextjs/server";

export function clerkConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  );
}

/**
 * Resolves the signed-in Clerk user id.
 *
 * - Production: requires Clerk and a signed-in session.
 * - Local dev: if CAROUSEL_DEV_USER is set, uses it for testing cloud routes
 *   without a browser session. Without Clerk keys, falls back to "local-dev".
 */
export async function getCurrentUserId(): Promise<string | null> {
  if (process.env.NODE_ENV !== "production" && process.env.CAROUSEL_DEV_USER) {
    return process.env.CAROUSEL_DEV_USER;
  }
  if (!clerkConfigured()) {
    return process.env.NODE_ENV !== "production" ? "local-dev" : null;
  }
  try {
    const { userId } = await auth();
    return userId ?? null;
  } catch (err) {
    console.error("Clerk auth failed:", err);
    return null;
  }
}

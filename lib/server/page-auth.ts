import { auth } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clerkConfigured } from "./auth";

/**
 * Server-side page guard. In local-only mode (no Clerk keys) this is a no-op;
 * when Clerk is configured, signed-out visitors are sent to /sign-in with a
 * redirect back to the page they requested.
 */
export async function requirePageAuth(path: string): Promise<void> {
  if (!clerkConfigured()) return;
  // Local dev: CAROUZO_DEV_USER bypasses sign-in for page routes too.
  if (process.env.NODE_ENV !== "production" && process.env.CAROUZO_DEV_USER) {
    return;
  }
  const { userId } = await auth();
  if (userId) return;

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto =
    h.get("x-forwarded-proto") ??
    (host?.startsWith("localhost") || host?.startsWith("127.0.0.1")
      ? "http"
      : "https");
  const redirectUrl = host ? `${proto}://${host}${path}` : path;
  redirect(`/sign-in?redirect_url=${encodeURIComponent(redirectUrl)}`);
}

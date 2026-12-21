import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";

const withClerk = clerkMiddleware(async (auth, req) => {
  // Billing actions need a signed-in user; the webhook endpoint stays public
  // (it authenticates via Dodo's signature instead of a session).
  const { pathname } = req.nextUrl;
  if (
    pathname === "/api/billing/checkout" ||
    pathname === "/api/billing/portal"
  ) {
    await auth.protect();
  }
});

export default function middleware(
  req: NextRequest,
  event: Parameters<typeof withClerk>[1]
) {
  const configured = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  );
  if (!configured) {
    // Local-only mode (no Clerk keys): /editor works with localStorage.
    return NextResponse.next();
  }
  return withClerk(req, event);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};

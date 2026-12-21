import { NextResponse } from "next/server";
import type { D1Database } from "@cloudflare/workers-types";
import { clerkConfigured, getCurrentUserId } from "./auth";
import { getBindings } from "./cloudflare";

export function apiError(status: number, error: string, message: string) {
  return NextResponse.json({ error, message }, { status });
}

export async function readJsonBody(
  req: Request,
  maxBytes = 300_000
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  const text = await req.text().catch(() => null);
  if (text === null) {
    return {
      ok: false,
      response: apiError(400, "bad_request", "Could not read request body."),
    };
  }
  if (text.length > maxBytes) {
    return {
      ok: false,
      response: apiError(413, "payload_too_large", "Request is too large."),
    };
  }
  try {
    return { ok: true, data: JSON.parse(text) };
  } catch {
    return {
      ok: false,
      response: apiError(400, "bad_request", "Invalid JSON body."),
    };
  }
}

export async function requireUserAndDb(): Promise<
  | { ok: true; userId: string; db: D1Database }
  | { ok: false; response: NextResponse }
> {
  // Anonymous mode (no Clerk keys): the client never calls the cloud APIs, so
  // keep the shared D1/R2 data unreachable instead of exposing an open bucket.
  if (!clerkConfigured()) {
    return {
      ok: false,
      response: apiError(
        503,
        "not_configured",
        "Accounts aren't enabled on this deployment yet."
      ),
    };
  }
  const userId = await getCurrentUserId();
  if (!userId) {
    return {
      ok: false,
      response: apiError(401, "unauthorized", "Please sign in to continue."),
    };
  }
  const { DB } = await getBindings();
  if (!DB) {
    return {
      ok: false,
      response: apiError(
        503,
        "not_configured",
        "Cloud storage isn't configured. Check the D1 binding in wrangler.jsonc."
      ),
    };
  }
  return { ok: true, userId, db: DB };
}

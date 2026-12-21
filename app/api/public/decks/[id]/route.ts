import { NextResponse } from "next/server";
import { getPublicDeck } from "@/lib/server/data";
import { getBindings } from "@/lib/server/cloudflare";
import { apiError } from "@/lib/server/http";
import { clientIp, rateLimited } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

/** Public share page data — no auth, only for decks the owner made public. */
export async function GET(req: Request, { params }: RouteContext) {
  if (rateLimited(clientIp(req), { max: 120 })) {
    return apiError(429, "rate_limited", "Too many requests. Try again shortly.");
  }
  const { id } = await params;
  if (!id || id.length > 80 || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return apiError(404, "not_found", "Carousel not found.");
  }
  const { DB } = await getBindings();
  if (!DB) {
    return apiError(503, "not_configured", "Storage isn't configured.");
  }
  const deck = await getPublicDeck(DB, id);
  if (!deck) {
    return apiError(404, "not_found", "Carousel not found.");
  }
  return NextResponse.json({ deck });
}
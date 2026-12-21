import { NextResponse } from "next/server";
import { cleanupOrphanedAssets, deleteDeck, getDeck, upsertDeck } from "@/lib/server/data";
import { getBindings } from "@/lib/server/cloudflare";
import { apiError, readJsonBody, requireUserAndDb } from "@/lib/server/http";
import { saveDeckRequestSchema } from "@/lib/server/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: RouteContext) {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!id || id.length > 80) {
    return apiError(400, "bad_request", "Invalid carousel id.");
  }

  const deck = await getDeck(auth.db, auth.userId, id);
  if (!deck) {
    return apiError(404, "not_found", "Carousel not found.");
  }
  return NextResponse.json({ deck });
}

export async function PUT(req: Request, { params }: RouteContext) {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!id || id.length > 80) {
    return apiError(400, "bad_request", "Invalid carousel id.");
  }

  const body = await readJsonBody(req);
  if (!body.ok) return body.response;
  const parsed = saveDeckRequestSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiError(
      400,
      "bad_request",
      parsed.error.issues[0]?.message ?? "Invalid deck."
    );
  }
  if (parsed.data.deck.id !== id) {
    return apiError(400, "bad_request", "Deck id does not match the URL.");
  }

  const saved = await upsertDeck(auth.db, auth.userId, parsed.data.deck);
  if (!saved) {
    return apiError(403, "forbidden", "You can't update that carousel.");
  }
  const { UPLOADS } = await getBindings();
  if (UPLOADS) {
    await cleanupOrphanedAssets(auth.db, UPLOADS, auth.userId);
  }
  return NextResponse.json({ deck: parsed.data.deck });
}

export async function DELETE(_req: Request, { params }: RouteContext) {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!id || id.length > 80) {
    return apiError(400, "bad_request", "Invalid carousel id.");
  }
  await deleteDeck(auth.db, auth.userId, id);
  const { UPLOADS } = await getBindings();
  if (UPLOADS) {
    await cleanupOrphanedAssets(auth.db, UPLOADS, auth.userId);
  }
  return NextResponse.json({ ok: true });
}

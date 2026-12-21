import { NextResponse } from "next/server";
import { getDefaultBrand, listDecks, upsertDeck } from "@/lib/server/data";
import { apiError, readJsonBody, requireUserAndDb } from "@/lib/server/http";
import { saveDeckRequestSchema } from "@/lib/server/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;
  const { db, userId } = auth;

  const [decks, defaultBrand] = await Promise.all([
    listDecks(db, userId),
    getDefaultBrand(db, userId),
  ]);
  return NextResponse.json({ decks, defaultBrand });
}

export async function POST(req: Request) {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;
  const { db, userId } = auth;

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

  const saved = await upsertDeck(db, userId, parsed.data.deck);
  if (!saved) {
    return apiError(409, "conflict", "That carousel id is already in use.");
  }
  return NextResponse.json({ deck: parsed.data.deck }, { status: 201 });
}

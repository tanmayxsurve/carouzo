import { NextResponse } from "next/server";
import { cleanupOrphanedAssets, getDefaultBrand, saveDefaultBrand } from "@/lib/server/data";
import { getBindings } from "@/lib/server/cloudflare";
import { apiError, readJsonBody, requireUserAndDb } from "@/lib/server/http";
import { saveSettingsRequestSchema } from "@/lib/server/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;
  const defaultBrand = await getDefaultBrand(auth.db, auth.userId);
  return NextResponse.json({ defaultBrand });
}

export async function PUT(req: Request) {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;
  const body = await readJsonBody(req, 50_000);
  if (!body.ok) return body.response;
  const parsed = saveSettingsRequestSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiError(
      400,
      "bad_request",
      parsed.error.issues[0]?.message ?? "Invalid brand settings."
    );
  }
  await saveDefaultBrand(auth.db, auth.userId, parsed.data.defaultBrand);
  const { UPLOADS } = await getBindings();
  if (UPLOADS) {
    await cleanupOrphanedAssets(auth.db, UPLOADS, auth.userId);
  }
  return NextResponse.json({ defaultBrand: parsed.data.defaultBrand });
}

import { getBindings } from "@/lib/server/cloudflare";
import { apiError, requireUserAndDb } from "@/lib/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

type AssetRow = {
  user_id: string;
  r2_key: string;
  mime: string;
};

export async function GET(_req: Request, { params }: RouteContext) {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!id || !/^[a-z0-9]{8,64}$/i.test(id)) {
    return apiError(404, "not_found", "Image not found.");
  }

  const row = await auth.db
    .prepare("SELECT user_id, r2_key, mime FROM assets WHERE id = ?")
    .bind(id)
    .first<AssetRow>();
  if (!row || row.user_id !== auth.userId) {
    return apiError(404, "not_found", "Image not found.");
  }

  const { UPLOADS } = await getBindings();
  if (!UPLOADS) {
    return apiError(503, "not_configured", "Image storage isn't configured.");
  }
  const object = await UPLOADS.get(row.r2_key);
  if (!object) {
    return apiError(404, "not_found", "Image not found.");
  }

  const headers = new Headers();
  headers.set("content-type", object.httpMetadata?.contentType ?? row.mime);
  headers.set("cache-control", "private, max-age=31536000, immutable");
  headers.set("etag", object.httpEtag);
  headers.set("content-length", String(object.size));
  return new Response(object.body as unknown as BodyInit, { headers });
}

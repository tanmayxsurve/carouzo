import { getBindings } from "@/lib/server/cloudflare";
import { deckReferencesAsset } from "@/lib/server/data";
import { apiError } from "@/lib/server/http";
import { clientIp, rateLimited } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * Serves an uploaded image only when it is referenced by a public deck.
 * The id doubles as an unguessable token, and the reference check keeps
 * images of private decks unreachable.
 */
export async function GET(req: Request, { params }: RouteContext) {
  if (rateLimited(clientIp(req), { max: 300 })) {
    return apiError(429, "rate_limited", "Too many requests. Try again shortly.");
  }
  const { id } = await params;
  if (!id || !/^[a-z0-9]{8,64}$/i.test(id)) {
    return apiError(404, "not_found", "Image not found.");
  }

  const { DB, UPLOADS } = await getBindings();
  if (!DB || !UPLOADS) {
    return apiError(503, "not_configured", "Storage isn't configured.");
  }
  if (!(await deckReferencesAsset(DB, id))) {
    return apiError(404, "not_found", "Image not found.");
  }

  const row = await DB.prepare("SELECT r2_key, mime FROM assets WHERE id = ?")
    .bind(id)
    .first<{ r2_key: string; mime: string }>();
  if (!row) {
    return apiError(404, "not_found", "Image not found.");
  }
  const object = await UPLOADS.get(row.r2_key);
  if (!object) {
    return apiError(404, "not_found", "Image not found.");
  }

  const headers = new Headers();
  headers.set("content-type", object.httpMetadata?.contentType ?? row.mime);
  headers.set("cache-control", "public, max-age=31536000, immutable");
  headers.set("etag", object.httpEtag);
  headers.set("content-length", String(object.size));
  return new Response(object.body as unknown as BodyInit, { headers });
}
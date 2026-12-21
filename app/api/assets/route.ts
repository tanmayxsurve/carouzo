import { NextResponse } from "next/server";
import { getBindings } from "@/lib/server/cloudflare";
import { apiError, readJsonBody, requireUserAndDb } from "@/lib/server/http";
import { uploadAssetRequestSchema } from "@/lib/server/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_BYTES = 8 * 1024 * 1024;
const DATA_URL_RE = /^data:(image\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/i;

function base64ToBytes(base64: string): Uint8Array {
  const bin = atob(base64.replace(/\s+/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export async function POST(req: Request) {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;
  const { db, userId } = auth;

  const { UPLOADS } = await getBindings();
  if (!UPLOADS) {
    return apiError(
      503,
      "not_configured",
      "Image storage isn't configured. Check the R2 binding in wrangler.jsonc."
    );
  }

  const body = await readJsonBody(req, MAX_BYTES + 200_000);
  if (!body.ok) return body.response;
  const parsed = uploadAssetRequestSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiError(400, "bad_request", "Invalid image upload.");
  }

  const match = DATA_URL_RE.exec(parsed.data.dataUrl);
  if (!match) {
    return apiError(400, "bad_request", "Unsupported image format.");
  }
  const mime = match[1].toLowerCase();
  if (!ALLOWED_MIME.has(mime)) {
    return apiError(400, "bad_request", "Unsupported image type.");
  }
  const bytes = base64ToBytes(match[2]);
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) {
    return apiError(413, "payload_too_large", "Image is too large.");
  }

  const id = crypto.randomUUID().replace(/-/g, "");
  const key = `assets/${userId}/${id}`;
  await UPLOADS.put(key, bytes, {
    httpMetadata: {
      contentType: mime,
      cacheControl: "private, max-age=31536000, immutable",
    },
  });

  await db
    .prepare(
      "INSERT INTO assets (id, user_id, r2_key, mime, size, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .bind(id, userId, key, mime, bytes.byteLength, Date.now())
    .run();

  return NextResponse.json({ id, url: `/api/assets/${id}` }, { status: 201 });
}

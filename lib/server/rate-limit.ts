/**
 * Minimal in-memory sliding-window rate limiter.
 * Works per worker instance (single Workers deployment) — good enough for the
 * free tier; replace with a Durable Object / KV counter if the app is ever
 * sharded across many instances.
 */

const hits = new Map<string, number[]>();

export function rateLimited(
  key: string,
  opts: { windowMs?: number; max?: number } = {}
): boolean {
  const windowMs = opts.windowMs ?? 5 * 60 * 1000;
  const max = opts.max ?? 12;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 10_000) hits.clear();
  return false;
}

/** Best-effort client IP from proxy headers (Workers / Cloudflare). */
export function clientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  );
}
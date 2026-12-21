import type { SlideImage } from "./deck";

type UnsplashResult = {
  id: string;
  alt_description?: string | null;
  description?: string | null;
  width: number;
  height: number;
  urls: { raw: string; full: string; regular: string; small: string; thumb: string };
  user: { name: string; links: { html: string } };
  links: { html: string };
};

export type StockImage = SlideImage & {
  id: string;
  thumb: string;
  width: number;
  height: number;
  author: string;
};

const UTM = "utm_source=carousel_studio&utm_medium=referral";

export function stockConfigured(): boolean {
  return !!process.env.UNSPLASH_ACCESS_KEY;
}

function normalizePhoto(r: UnsplashResult, width = 1080): StockImage {
  const base = r.urls.raw;
  const src = `${base}&w=${width}&q=80&fm=jpg&fit=max&crop=entropy`;
  return {
    id: r.id,
    src,
    thumb: r.urls.small,
    width: r.width,
    height: r.height,
    alt: r.alt_description ?? r.description ?? "Stock photo",
    credit: `Photo by ${r.user.name} on Unsplash`,
    creditUrl: `${r.user.links.html}?${UTM}`,
    author: r.user.name,
  };
}

export async function searchUnsplash(
  query: string,
  opts: { perPage?: number; orientation?: "portrait" | "squarish" | "landscape" } = {}
): Promise<StockImage[]> {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  const q = query.trim();
  if (!key || !q) return [];
  const params = new URLSearchParams({
    query: q.slice(0, 120),
    per_page: String(opts.perPage ?? 12),
    orientation: opts.orientation ?? "portrait",
    content_filter: "high",
  });
  try {
    const res = await fetch(`https://api.unsplash.com/search/photos?${params}`, {
      headers: {
        Authorization: `Client-ID ${key}`,
        "Accept-Version": "v1",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: UnsplashResult[] };
    return (data.results ?? []).map((r) => normalizePhoto(r));
  } catch {
    return [];
  }
}

/** Best-effort: pick one stock photo for a query. */
export async function pickStockImage(query: string): Promise<StockImage | null> {
  const results = await searchUnsplash(query, { perPage: 1, orientation: "portrait" });
  return results[0] ?? null;
}

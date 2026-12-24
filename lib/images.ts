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

type CommonsPage = {
  title: string;
  index?: number;
  imageinfo?: {
    url?: string;
    thumburl?: string;
    descriptionurl?: string;
    width?: number;
    height?: number;
    extmetadata?: Record<string, { value?: string }>;
  }[];
};

export type StockImage = SlideImage & {
  id: string;
  thumb: string;
  width: number;
  height: number;
  author: string;
};

export type StockOrientation = "portrait" | "squarish" | "landscape";

type SearchOpts = { perPage?: number; orientation?: StockOrientation };

const UTM = "utm_source=carouzo&utm_medium=referral";

/**
 * Stock search is always available: Wikimedia Commons needs no API key, and
 * Unsplash is used first when its free key is set.
 */
export function stockConfigured(): boolean {
  return true;
}

function stripHtml(value: string | undefined): string {
  return (value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizePhoto(r: UnsplashResult, width = 1080): StockImage {
  const base = r.urls.raw;
  const src = `${base}&w=${width}&q=80&fm=jpg&fit=max&crop=entropy`;
  return {
    id: `unsplash-${r.id}`,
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
  opts: SearchOpts = {}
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

/** Wikimedia Commons search — no API key required, free-licensed photos. */
export async function searchWikimediaCommons(
  query: string,
  opts: SearchOpts = {}
): Promise<StockImage[]> {
  const q = query.trim();
  if (!q) return [];
  const limit = opts.perPage ?? 12;
  const headers = { "User-Agent": "Carouzo/1.0 (https://www.carouzo.site)" };
  try {
    // MediaWiki REST search (more reliable than CirrusSearch on the action API).
    const searchParams = new URLSearchParams({
      q: q.slice(0, 120),
      limit: String(Math.min(Math.max(limit * 3, limit), 50)),
    });
    const searchRes = await fetch(
      `https://commons.wikimedia.org/w/rest.php/v1/search/page?${searchParams}`,
      { headers, cache: "no-store", signal: AbortSignal.timeout(8000) }
    );
    if (!searchRes.ok) return [];
    const searchData = (await searchRes.json()) as {
      pages?: { key?: string; title?: string }[];
    };
    const titles = (searchData.pages ?? [])
      .map((p) => p.key ?? p.title ?? "")
      .filter((t) => /\.(jpe?g|png|webp)$/i.test(t))
      .slice(0, 40);
    if (titles.length === 0) return [];

    const infoParams = new URLSearchParams({
      action: "query",
      format: "json",
      titles: titles.join("|"),
      prop: "imageinfo",
      iiprop: "url|size|extmetadata",
      iiurlwidth: "1080",
    });
    const infoRes = await fetch(
      `https://commons.wikimedia.org/w/api.php?${infoParams}`,
      { headers, cache: "no-store", signal: AbortSignal.timeout(8000) }
    );
    if (!infoRes.ok) return [];
    const infoData = (await infoRes.json()) as {
      query?: { pages?: Record<string, CommonsPage> };
    };
    const byTitle = new Map<string, CommonsPage>();
    for (const page of Object.values(infoData.query?.pages ?? {})) {
      byTitle.set(page.title, page);
    }

    const results: StockImage[] = [];
    for (const title of titles) {
      const page = byTitle.get(title);
      const info = page?.imageinfo?.[0];
      if (!info?.thumburl || !info.url) continue;
      const width = info.width ?? 0;
      const height = info.height ?? 0;
      // Skip portrait/landscape mismatches when the caller asked for one.
      if (opts.orientation === "portrait" && width >= height) continue;
      if (opts.orientation === "landscape" && height > width) continue;
      const meta = info.extmetadata ?? {};
      const author =
        stripHtml(meta.Artist?.value) ||
        stripHtml(meta.Credit?.value) ||
        "Wikimedia Commons contributor";
      const cleanTitle = title.replace(/^File:/, "").replace(/\.[a-z0-9]+$/i, "");
      results.push({
        id: `wikimedia-${cleanTitle}`,
        src: info.thumburl,
        thumb: info.thumburl,
        width,
        height,
        alt: cleanTitle.slice(0, 160),
        credit: `Photo by ${author} via Wikimedia Commons`,
        creditUrl: info.descriptionurl ?? "https://commons.wikimedia.org",
        author,
      });
      if (results.length >= limit) break;
    }
    return results;
  } catch {
    return [];
  }
}

/**
 * Search stock photos with automatic provider fallback:
 * Unsplash → Wikimedia Commons (free, no API key).
 */
export async function searchStockImages(
  query: string,
  opts: SearchOpts = {}
): Promise<StockImage[]> {
  const chain = [searchUnsplash, searchWikimediaCommons];
  for (const provider of chain) {
    const results = await provider(query, opts);
    if (results.length > 0) return results;
  }
  return [];
}

/** Best-effort: pick one stock photo for a query. */
export async function pickStockImage(query: string): Promise<StockImage | null> {
  const portrait = await searchStockImages(query, {
    perPage: 1,
    orientation: "portrait",
  });
  if (portrait[0]) return portrait[0];
  // Some providers (e.g. Wikimedia Commons) may have no portrait matches for
  // a query; accept any orientation since slides crop with object-fit: cover.
  const any = await searchStockImages(query, { perPage: 1 });
  return any[0] ?? null;
}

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

type PexelsPhoto = {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  alt?: string;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
    portrait: string;
    landscape: string;
    tiny: string;
  };
};

type PixabayHit = {
  id: number;
  pageURL: string;
  tags: string;
  previewURL: string;
  webformatURL: string;
  largeImageURL: string;
  imageWidth: number;
  imageHeight: number;
  user: string;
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
 * Unsplash / Pexels / Pixabay are used first when their free keys are set.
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

export async function searchPexels(
  query: string,
  opts: SearchOpts = {}
): Promise<StockImage[]> {
  const key = process.env.PEXELS_API_KEY;
  const q = query.trim();
  if (!key || !q) return [];
  const orientation =
    opts.orientation === "squarish" ? "square" : (opts.orientation ?? "portrait");
  const params = new URLSearchParams({
    query: q.slice(0, 120),
    per_page: String(opts.perPage ?? 12),
    orientation,
  });
  try {
    const res = await fetch(`https://api.pexels.com/v1/search?${params}`, {
      headers: { Authorization: key },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { photos?: PexelsPhoto[] };
    return (data.photos ?? []).map((p) => ({
      id: `pexels-${p.id}`,
      src: p.src.large2x || p.src.large,
      thumb: p.src.medium || p.src.small,
      width: p.width,
      height: p.height,
      alt: (p.alt || "Stock photo").slice(0, 160),
      credit: `Photo by ${p.photographer} on Pexels`,
      creditUrl: p.url,
      author: p.photographer,
    }));
  } catch {
    return [];
  }
}

export async function searchPixabay(
  query: string,
  opts: SearchOpts = {}
): Promise<StockImage[]> {
  const key = process.env.PIXABAY_API_KEY;
  const q = query.trim();
  if (!key || !q) return [];
  const orientation =
    opts.orientation === "landscape"
      ? "horizontal"
      : opts.orientation === "portrait"
        ? "vertical"
        : "all";
  const params = new URLSearchParams({
    key,
    q: q.slice(0, 120),
    image_type: "photo",
    orientation,
    per_page: String(Math.min(Math.max(opts.perPage ?? 12, 3), 200)),
    safesearch: "true",
  });
  try {
    const res = await fetch(`https://pixabay.com/api/?${params}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { hits?: PixabayHit[] };
    return (data.hits ?? []).map((h) => ({
      id: `pixabay-${h.id}`,
      src: h.largeImageURL || h.webformatURL,
      thumb: h.previewURL || h.webformatURL,
      width: h.imageWidth,
      height: h.imageHeight,
      alt: h.tags || "Stock photo",
      credit: `Photo by ${h.user} on Pixabay`,
      creditUrl: h.pageURL,
      author: h.user,
    }));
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
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    generator: "search",
    gsrsearch: `filetype:bitmap ${q.slice(0, 120)}`,
    gsrnamespace: "6",
    gsrlimit: String(Math.min(Math.max(limit * 2, limit), 50)),
    prop: "imageinfo",
    iiprop: "url|size|extmetadata",
    iiurlwidth: "1080",
  });
  try {
    const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
      headers: { "User-Agent": "Carouzo/1.0 (https://www.carouzo.site)" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      query?: { pages?: Record<string, CommonsPage> };
    };
    const pages = Object.values(data.query?.pages ?? {}).sort(
      (a, b) => (a.index ?? 0) - (b.index ?? 0)
    );
    const results: StockImage[] = [];
    for (const page of pages) {
      const info = page.imageinfo?.[0];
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
      const title = page.title.replace(/^File:/, "").replace(/\.[a-z0-9]+$/i, "");
      results.push({
        id: `wikimedia-${title}`,
        src: info.thumburl,
        thumb: info.thumburl,
        width,
        height,
        alt: title.slice(0, 160),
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
 * Unsplash → Pexels → Pixabay → Wikimedia Commons.
 * Each keyed provider is skipped unless its free API key is configured.
 */
export async function searchStockImages(
  query: string,
  opts: SearchOpts = {}
): Promise<StockImage[]> {
  const chain = [searchUnsplash, searchPexels, searchPixabay, searchWikimediaCommons];
  for (const provider of chain) {
    const results = await provider(query, opts);
    if (results.length > 0) return results;
  }
  return [];
}

/** Best-effort: pick one stock photo for a query. */
export async function pickStockImage(query: string): Promise<StockImage | null> {
  const results = await searchStockImages(query, {
    perPage: 1,
    orientation: "portrait",
  });
  return results[0] ?? null;
}

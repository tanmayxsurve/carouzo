/**
 * Safe article fetching for URL → carousel.
 *
 * SSRF guard: resolves the hostname via Cloudflare's DNS-over-HTTPS JSON API
 * and rejects any address in private/reserved ranges before fetching. Each
 * redirect hop is re-validated (max 3 hops). If the DoH lookup fails, the
 * request is allowed through with a hostname-length sanity check rather than
 * breaking the feature on DNS hiccups.
 */

const MAX_HOPS = 3;
const MAX_BYTES = 2_000_000; // only the first N bytes of HTML are read
const MAX_TEXT = 6_000;
const TIMEOUT_MS = 8_000;
const JINA_TIMEOUT_MS = 12_000;
const WAYBACK_TIMEOUT_MS = 15_000;

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** Reads up to `limit` bytes of the response body as text (streaming). */
async function readBodyLimited(res: Response, limit: number): Promise<string> {
  if (!res.body) {
    const full = await res.text();
    return full.slice(0, limit);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: false });
  let text = "";
  let size = 0;
  try {
    while (size < limit) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      text += decoder.decode(value, { stream: true });
      if (text.length > limit) break;
    }
  } finally {
    reader.cancel().catch(() => {});
  }
  return text;
}

export type ArticleResult =
  | { ok: true; title: string; description: string; text: string }
  | { ok: false; status: number; error: string; message: string };

function isPrivateIp(ip: string): boolean {
  const ipv4 = ip.toLowerCase();
  if (ipv4.includes(":")) {
    // IPv4-mapped IPv6 (::ffff:a.b.c.d) — check the embedded v4 address.
    const v4 = /::ffff:(\d+\.\d+\.\d+\.\d+)/.exec(ipv4)?.[1];
    if (v4) return isPrivateIp(v4);
    if (ipv4 === "::1") return true;
    return false;
  }
  const parts = ipv4.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
  const [a, b] = parts;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) || // CGNAT
    (a === 169 && b === 254) || // link-local
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a >= 224) // multicast/reserved
  );
}

async function lookupHost(hostname: string): Promise<string[]> {
  try {
    const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(
      hostname
    )}&type=A&ct=application/dns-json`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(4000),
      headers: { accept: "application/dns-json" },
    });
    if (!res.ok) return [];
    const j = (await res.json()) as { Answer?: { type: number; data: string }[] };
    return (j.Answer ?? [])
      .filter((a) => a.type === 1)
      .map((a) => a.data);
  } catch {
    return [];
  }
}

async function validateHost(hostname: string): Promise<boolean> {
  if (hostname === "localhost" || hostname.endsWith(".local")) return false;
  if (hostname.length < 4 || hostname.length > 253) return false;

  // IP literals — check the address directly, no DNS needed.
  const stripped = hostname.replace(/^\[|\]$/g, "");
  if (
    /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(stripped) ||
    stripped.includes(":")
  ) {
    return !isPrivateIp(stripped);
  }

  const ips = await lookupHost(hostname);
  if (ips.length === 0) return true; // DNS hiccup — allow, fetch will surface 404s
  return ips.every((ip) => !isPrivateIp(ip));
}

/**
 * Fallback: Wayback Machine snapshot. Archive.org serves a raw HTML copy of
 * most popular pages, fetched from their own IPs — typically untouched by the
 * origin site's bot walls. No account or key needed.
 */
async function tryWayback(
  urlStr: string
): Promise<{ title: string; description: string; text: string } | null> {
  const attempts = [0, 1]; // retry once — archive.org throttles bursts
  for (const attempt of attempts) {
    try {
      const snapshot = `https://web.archive.org/web/2id_/${encodeURIComponent(urlStr)}`;
      const res = await fetch(snapshot, {
        redirect: "follow",
        signal: AbortSignal.timeout(WAYBACK_TIMEOUT_MS),
        headers: {
          "user-agent": BROWSER_UA,
          accept: "text/html,application/xhtml+xml,*/*",
        },
      });
      if (!res.ok) {
        if (attempt < attempts.length - 1) {
          await new Promise((r) => setTimeout(r, 2000));
        }
        continue;
      }
      const body = await readBodyLimited(res, MAX_BYTES);
      const article = extractArticle(body);
      if (article.text.replace(/\s/g, "").length < 80) return null;
      return article;
    } catch {
      if (attempt < attempts.length - 1) {
        await new Promise((r) => setTimeout(r, 2000));
        continue;
      }
      return null;
    }
  }
  return null;
}

/**
 * Fallback reader for bot-protected pages: Jina Reader (r.jina.ai) renders the
 * page server-side and returns Markdown text, which bypasses most news sites'
 * 403 bot walls. Only used when the direct fetch is blocked or yields no text.
 */
async function tryJinaReader(
  urlStr: string
): Promise<{ title: string; description: string; text: string } | null> {
  try {
    const headers: Record<string, string> = {
      accept: "text/markdown,text/plain,*/*",
      "x-return-format": "markdown",
    };
    // An optional Jina Reader API key (https://jina.ai) lifts the anonymous
    // per-domain abuse blocks and raises free-tier rate limits.
    const jinaKey = process.env.JINA_API_KEY;
    if (jinaKey) headers.authorization = `Bearer ${jinaKey}`;

    const res = await fetch(`https://r.jina.ai/${encodeURIComponent(urlStr)}`, {
      redirect: "follow",
      signal: AbortSignal.timeout(JINA_TIMEOUT_MS),
      headers,
    });
    if (!res.ok) return null;
    const raw = await res.text();
    if (raw.length > MAX_BYTES) return null;

    const text = raw
      .split("\n")
      .filter((line) => !/^(powered by jina|markdown text exported|⁉️|❓)/i.test(line.trim()))
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/^https?:\/\/\S+\n+/i, "")
      .trim()
      .slice(0, MAX_TEXT);

    if (text.replace(/\s/g, "").length < 80) return null;
    const title = /^#\s+(.+)$/m.exec(text)?.[1]?.trim()?.slice(0, 160) ?? "";
    return { title, description: "", text };
  } catch {
    return null;
  }
}

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&hellip;/gi, "…")
    .replace(/&mdash;/gi, "—")
    .replace(/&ndash;/gi, "–")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function extractArticle(html: string): { title: string; description: string; text: string } {
  // Kill script/style/template noise first.
  const cleaned = html
    .replace(/<(script|style|noscript|svg|template|head|iframe|form)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");

  // Prefer semantic regions (<article> / <main>) so nav menus don't pollute
  // the extracted text.
  let region = cleaned;
  const articleStart = /<article[^>]*>/i.exec(cleaned);
  if (articleStart) {
    const after = cleaned.slice(articleStart.index);
    const articleEnd = /<\/article>/i.exec(after);
    region = articleEnd
      ? after.slice(0, articleEnd.index + "</article>".length)
      : after.slice(0, 120_000);
  } else {
    const mainStart = /<main[^>]*>/i.exec(cleaned);
    if (mainStart) {
      const after = cleaned.slice(mainStart.index);
      const mainEnd = /<\/main>/i.exec(after);
      region = mainEnd ? after.slice(0, mainEnd.index) : after;
    }
  }

  const title =
    /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i.exec(cleaned)?.[1] ||
    /<title[^>]*>([\s\S]*?)<\/title>/i.exec(cleaned)?.[1] ||
    /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(region)?.[1] ||
    "";
  const description =
    /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i.exec(cleaned)?.[1] ||
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i.exec(cleaned)?.[1] ||
    "";

  // Pull prose from paragraphs, headings, list items and blockquotes.
  // Small blocks are usually nav/menu noise, so drop anything under 14 chars.
  const blocks: string[] = [];
  const blockRe =
    /<(p|h1|h2|h3|h4|h5|h6|li|blockquote)[^>]*>([\s\S]*?)<\/\1>/gi;
  let m: RegExpExecArray | null;
  while ((m = blockRe.exec(region)) !== null) {
    const innerText = stripTags(m[2]);
    if (innerText.length >= 14) blocks.push(innerText);
    if (blocks.length >= 150) break;
  }

  let text = blocks.join("\n").slice(0, MAX_TEXT);
  if (text.replace(/\s/g, "").length < 80) {
    // Fallback: whole-body text for pages without semantic markup.
    const body = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(cleaned)?.[1] ?? cleaned;
    text = stripTags(body).slice(0, MAX_TEXT);
  }

  return {
    title: decodeEntities(title).slice(0, 160),
    description: decodeEntities(description).slice(0, 300),
    text,
  };
}

export async function fetchArticle(rawUrl: string): Promise<ArticleResult> {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return { ok: false, status: 422, error: "invalid_url", message: "That link isn't valid." };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return {
      ok: false,
      status: 422,
      error: "invalid_url",
      message: "Only http:// and https:// links are supported.",
    };
  }
  if (url.hostname.includes("@") || url.username || url.password) {
    return { ok: false, status: 422, error: "invalid_url", message: "That link isn't valid." };
  }

  let current: URL = url;
  for (let hop = 0; hop <= MAX_HOPS; hop++) {
    if (!(await validateHost(current.hostname))) {
      return {
        ok: false,
        status: 403,
        error: "blocked",
        message: "This link points to a private or restricted address.",
      };
    }

    let res: Response;
    try {
      res = await fetch(current.toString(), {
        redirect: "manual",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        // A realistic browser UA: many news sites 403 obvious bot strings.
        headers: {
          "user-agent": BROWSER_UA,
          accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
          "accept-language": "en-US,en;q=0.9",
        },
      });
    } catch {
      return {
        ok: false,
        status: 502,
        error: "fetch_failed",
        message: "Couldn't reach that page. Check the link and try again.",
      };
    }

    if (res.status === 403 || res.status === 401 || res.status === 429) {
      // Some sites are bot-protected — try archived + reader-proxy fallbacks.
      const wayback = await tryWayback(current.toString());
      if (wayback) return { ok: true, ...wayback };
      const jina = await tryJinaReader(current.toString());
      if (jina) return { ok: true, ...jina };
      return {
        ok: false,
        status: 403,
        error: "blocked",
        message:
          "This site blocks automated readers. Try copying and pasting the article text instead — or if it's a brand-new story, try again in a day or two once it's archived.",
      };
    }

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location || hop === MAX_HOPS) {
        return {
          ok: false,
          status: 502,
          error: "fetch_failed",
          message: "Too many redirects.",
        };
      }
      try {
        current = new URL(location, current);
      } catch {
        return {
          ok: false,
          status: 422,
          error: "fetch_failed",
          message: "The page redirected somewhere invalid.",
        };
      }
      if (current.protocol !== "http:" && current.protocol !== "https:") {
        return {
          ok: false,
          status: 422,
          error: "invalid_url",
          message: "Only http:// and https:// links are supported.",
        };
      }
      continue;
    }

    if (!res.ok) {
      return {
        ok: false,
        status: 502,
        error: "fetch_failed",
        message: `The page returned an error (${res.status}).`,
      };
    }

    const type = (res.headers.get("content-type") ?? "").toLowerCase();
    if (
      !type.includes("text/html") &&
      !type.includes("text/plain") &&
      !type.includes("xhtml")
    ) {
      return {
        ok: false,
        status: 415,
        error: "not_a_page",
        message: "That link doesn't point to a readable web page.",
      };
    }

    const body = await readBodyLimited(res, MAX_BYTES);
    if (body.replace(/\s/g, "").length < 40) {
      return {
        ok: false,
        status: 422,
        error: "no_content",
        message: "Couldn't read meaningful text from that page.",
      };
    }

    const article = extractArticle(body);
    if (article.text.replace(/\s/g, "").length < 80) {
      // Page fetched but not much readable text — try fallbacks.
      const wayback = await tryWayback(current.toString());
      if (wayback) return { ok: true, ...wayback };
      const jina = await tryJinaReader(current.toString());
      if (jina) return { ok: true, ...jina };
      return {
        ok: false,
        status: 422,
        error: "no_content",
        message: "Couldn't read meaningful text from that page.",
      };
    }
    return {
      ok: true,
      ...article,
      text: article.text,
    };
  }

  return {
    ok: false,
    status: 502,
    error: "fetch_failed",
    message: "Couldn't reach that page.",
  };
}
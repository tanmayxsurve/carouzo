import type { MetadataRoute } from "next";
import { listPublicDecks } from "@/lib/server/data";
import { getBindings } from "@/lib/server/cloudflare";

export const dynamic = "force-dynamic";

const base = () => process.env.NEXT_PUBLIC_SITE_URL || "https://carouzo.workers.dev";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${base()}`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base()}/pricing`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base()}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base()}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base()}/refund-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  // Public share pages are indexable — include them so search engines discover
  // every shared carousel.
  try {
    const { DB } = await getBindings();
    if (DB) {
      const decks = await listPublicDecks(DB);
      for (const d of decks) {
        pages.push({
          url: `${base()}/c/${encodeURIComponent(d.id)}`,
          lastModified: new Date(d.updated_at),
          changeFrequency: "weekly",
          priority: 0.6,
        });
      }
    }
  } catch (err) {
    console.error("Sitemap: could not load public decks:", err);
  }

  return pages;
}
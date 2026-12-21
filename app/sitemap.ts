import type { MetadataRoute } from "next";

const base = () => process.env.NEXT_PUBLIC_SITE_URL || "https://carouzo.workers.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/privacy", "/terms", "/pricing"];
  return pages.map((p) => ({
    url: `${base()}${p}`,
    lastModified: now,
    changeFrequency: p === "" ? "weekly" : "yearly",
    priority: p === "" ? 1 : 0.3,
  }));
}
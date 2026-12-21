import type { MetadataRoute } from "next";

const base = () => process.env.NEXT_PUBLIC_SITE_URL || "https://carouzo.workers.dev";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/editor", "/sign-in", "/sign-up"],
      },
      {
        userAgent: ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"],
        allow: "/",
      },
    ],
    sitemap: `${base()}/sitemap.xml`,
  };
}
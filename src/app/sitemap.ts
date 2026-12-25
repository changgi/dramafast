import type { MetadataRoute } from "next";
import { SERIES } from "@/lib/catalog";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url.replace(/\/$/, "");
  const now = new Date();

  const staticRoutes = ["", "/for-you", "/wishlist", "/coins"].map((path) => ({
    url: `${base}${path || "/"}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: path === "" ? 1 : 0.6,
  }));

  const seriesRoutes = SERIES.flatMap((s) => [
    {
      url: `${base}/series/${s.id}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    ...s.episodes.map((e) => ({
      url: `${base}/play/${s.id}/${e.number}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ]);

  return [...staticRoutes, ...seriesRoutes];
}

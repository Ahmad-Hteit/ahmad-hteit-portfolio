import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl()}/`, lastModified: new Date("2026-12-06"), changeFrequency: "monthly", priority: 1 }];
}

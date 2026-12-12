import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/planner", "/approaches", "/faq", "/disclaimer", "/exchange"].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date("2026-11-21"),
  }));
}

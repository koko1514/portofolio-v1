import type { MetadataRoute } from "next";
import { projects, SITE_URL } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  return [SITE_URL, ...projects.map((p) => `${SITE_URL}/projects/${p.slug}`)].map((url) => ({
    url,
  }));
}

import type { MetadataRoute } from "next";
import { projects, SITE_URL } from "@/lib/data";
import { inLang, LANGS } from "@/lib/lang";
import { languages } from "@/lib/seo";

const full = (path: string) => SITE_URL + (path === "/" ? "" : path);

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/projects", ...projects.map((p) => `/projects/${p.slug}`)].flatMap((path) =>
    LANGS.map((lang) => ({
      url: full(inLang(path, lang)),
      alternates: {
        languages: Object.fromEntries(
          Object.entries(languages(path)).map(([name, to]) => [name, full(to)]),
        ),
      },
    })),
  );
}

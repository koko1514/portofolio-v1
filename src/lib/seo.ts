import type { Metadata } from "next";
import { person, SITE_URL, type Project } from "./data";
import { inLang, LANGS, type Lang } from "./lang";

/** The address of a page in every language, for search engines. English is for everyone else as well. */
export const languages = (path: string) => ({
  ...Object.fromEntries(LANGS.map((l) => [l, inLang(path, l)])),
  "x-default": inLang(path, "en"),
});

/** The address and the sharing card of a page. `path` is the English one. Next.js replaces `openGraph` as a whole, so every page needs all of it. */
export const pageMetadata = (
  lang: Lang,
  path: string,
  title: string,
  description: string,
  type: "website" | "article" = "website",
): Metadata => ({
  description,
  alternates: { canonical: inLang(path, lang), languages: languages(path) },
  openGraph: {
    type,
    url: inLang(path, lang),
    title,
    description,
    siteName: person.name,
    locale: lang === "en" ? "en_US" : "id_ID",
  },
});

const ME = `${SITE_URL}/#person`;

/** Tells search engines who the site is about. */
export const siteData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: person.name,
      alternateName: person.shortName,
      inLanguage: LANGS,
      publisher: { "@id": ME },
    },
    {
      "@type": "Person",
      "@id": ME,
      name: person.name,
      alternateName: person.shortName,
      url: SITE_URL,
      image: `${SITE_URL}/img/portrait.webp`,
      description: person.description,
      sameAs: [person.linkedin, person.github],
      jobTitle: "Odoo Developer",
      worksFor: { "@type": "Organization", name: "CV. Aplysit" },
      affiliation: { "@type": "CollegeOrUniversity", name: "Institut Teknologi Harapan Bangsa" },
      address: { "@type": "PostalAddress", addressLocality: "Bandung", addressCountry: "ID" },
    },
  ],
};

export const projectData = (project: Project, lang: Lang, listName: string) => {
  const list = SITE_URL + inLang("/projects", lang);
  const url = `${list}/${project.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        name: project.name,
        description: project.lede,
        url,
        inLanguage: lang,
        ...(project.cover && { image: SITE_URL + project.cover.src }),
        contributor: { "@id": ME },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: listName, item: list },
          { "@type": "ListItem", position: 2, name: project.name, item: url },
        ],
      },
    ],
  };
};

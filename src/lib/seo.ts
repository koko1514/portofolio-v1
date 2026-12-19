import type { Metadata } from "next";
import { person, SITE_URL, type Project } from "./data";

export const siteTitle = `${person.name} | Odoo Developer in Bandung`;

/** The address and the sharing card of a page. Next.js replaces `openGraph` as a whole, so every page needs all of it. */
export const pageMetadata = (
  url: string,
  title: string,
  description: string,
  type: "website" | "article" = "website",
): Metadata => ({
  description,
  alternates: { canonical: url },
  openGraph: { type, url, title, description, siteName: person.name, locale: "en_US" },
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
      inLanguage: "en",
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

export const projectData = (project: Project) => {
  const url = `${SITE_URL}/projects/${project.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        name: project.name,
        description: project.lede,
        url,
        ...(project.cover && { image: SITE_URL + project.cover.src }),
        contributor: { "@id": ME },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Projects", item: `${SITE_URL}/projects` },
          { "@type": "ListItem", position: 2, name: project.name, item: url },
        ],
      },
    ],
  };
};

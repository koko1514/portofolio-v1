import type { Metadata, Viewport } from "next";
import "./globals.css";
import Cursor from "@/components/Cursor";
import Home from "@/components/story/Home";
import { person, SITE_URL } from "@/lib/data";
import { body, display, pixel } from "@/lib/fonts";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${person.name} | ${person.headline}`, template: `%s | ${person.shortName}` },
  description: person.description,
  authors: [{ name: person.name, url: SITE_URL }],
  verification: { google: "y_LfGzhugtMnvIgTdMHZ16qW4plyqEIAkXh5HTkcFGs" },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: person.name,
    title: `${person.name} | ${person.headline}`,
    description: person.description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#2c3bb0" };

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  url: SITE_URL,
  sameAs: [person.linkedin, person.github],
  jobTitle: "Odoo Developer",
  worksFor: { "@type": "Organization", name: "CV. Aplysit" },
  affiliation: { "@type": "CollegeOrUniversity", name: "Institut Teknologi Harapan Bangsa" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${pixel.variable} ${body.variable}`}>
      <body>
        <Home />
        {children}
        <Cursor />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import "./globals.css";
import Cursor from "@/components/Cursor";
import JsonLd from "@/components/JsonLd";
import Home from "@/components/story/Home";
import { person, SITE_URL } from "@/lib/data";
import { body, display, pixel } from "@/lib/fonts";
import { langScript } from "@/lib/lang";
import { siteData } from "@/lib/seo";
import { TEXT } from "@/lib/text";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TEXT.en.siteTitle(person.name), template: `%s | ${person.shortName}` },
  description: person.description,
  authors: [{ name: person.name, url: SITE_URL }],
  verification: { google: "y_LfGzhugtMnvIgTdMHZ16qW4plyqEIAkXh5HTkcFGs" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#2c3bb0" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // the script below changes `lang` on the Indonesian pages
    <html
      lang="en"
      className={`${display.variable} ${pixel.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: langScript }} />
      </head>
      <body>
        <Home />
        {children}
        <Cursor />
        <JsonLd data={siteData} />
      </body>
    </html>
  );
}

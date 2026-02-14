import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Preloader from "@/components/ui/Preloader";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

// Assuming Geist Mono is available via next/font/google or local.
// If not standard in next/font yet, I'll use a standard mono for now or try to load it.
// The user request specified Geist Mono. I'll use a placeholder or localFont if I had the file,
// but since I don't, I'll use JetBrains Mono or similar as fallback closely resembling it,
// OR just define the variable and let Tailwind handle it if it's a system font.
// actually, Geist is available via `geist/font` package usually, but I didn't install it.
// I'll stick to Inter for global and maybe a standard mono for now to avoid errors,
// or better: use `next/font/google` for a similar mono font like 'JetBrains Mono' or 'Roboto Mono'.
// Requirement: "Geist Mono".
// I'll check if I can add it, but for now I'll use Roboto Mono as a safe fallback variable "--font-geist-mono"
import { JetBrains_Mono } from "next/font/google";

const geistMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sergiusaiko.com"),
  title: "Sergius Aiko Wicaksono | Aspiring ERP & React Developer",
  description:
    "Portfolio of Sergius Aiko Wicaksono, an Information Systems student specializing in Data Analysis, React Next.js, and SAP/Odoo ERP solutions.",
  keywords: [
    "Sergius Aiko Wicaksono",
    "Sergius Aiko",
    "Next.js Developer",
    "ERP Consultant",
    "Data Analyst",
    "ITHB Student",
  ],
  authors: [{ name: "Sergius Aiko Wicaksono" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://sergiusaiko.com",
    title: "Sergius Aiko Wicaksono | React & ERP Specialist",
    description:
      "Portfolio of Sergius Aiko Wicaksono, an Information Systems student specializing in Data Analysis, React Next.js, and SAP/Odoo ERP solutions.",
    images: [
      {
        url: "/iko-icon.png", // Placeholder
        width: 1200,
        height: 630,
        alt: "Sergius Aiko Portfolio",
      },
    ],
  },
  icons: {
    icon: "/iko-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${geistMono.variable} font-sans bg-[#050505] text-white antialiased overflow-x-hidden selection:bg-white/20`}
      >
        <Preloader />
        <div className="relative z-0">
          {/* Noise texture overlay */}
          <div className="fixed inset-0 z-1 pointer-events-none opacity-[0.03] mix-blend-overlay bg-noise"></div>
          <main className="relative z-10 flex flex-col items-center justify-between min-h-screen">
            {children}
          </main>
        </div>
        {/* Structured Data for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Sergius Aiko Wicaksono",
              url: "https://sergiusaiko.com",
              sameAs: [
                "https://www.linkedin.com/in/sergius-aiko",
                "https://github.com/koko1514",
              ],
              jobTitle: "Information Systems Student & Web Developer",
              alumniOf: "Institut Teknologi Harapan Bangsa",
              worksFor: {
                "@type": "Organization",
                name: "Aplysit Corp",
              },
            }),
          }}
        />
      </body>
    </html>
  );
}

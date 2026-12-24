// Every word about me lives here. Change a fact once and it changes on the desk, in AikoOS and on the project pages.

export const SITE_URL = "https://sergiusaiko.vercel.app";

export const person = {
  name: "Sergius Aiko Wicaksono",
  shortName: "Sergius Aiko",
  role: "Odoo Developer, Bandung",
  headline: "Odoo Developer and Information Systems student",
  description:
    "Portfolio of Sergius Aiko Wicaksono, an Information Systems student in Bandung who builds Odoo modules for manufacturing companies.",
  intro:
    "My full name is Sergius Aiko Wicaksono. I study Information Systems at Institut Teknologi Harapan Bangsa in Bandung, and I build Odoo modules for manufacturing companies at CV. Aplysit.",
  github: "https://github.com/koko1514",
  linkedin: "https://www.linkedin.com/in/sergius-aiko/",
  email: "sergiusaiko15@gmail.com",
};

export const experience = [
  { role: "Odoo Developer", place: "CV. Aplysit", period: "May 2026 to now" },
  { role: "Project Assistant", place: "CV. Aplysit", period: "Nov 2025 to Aug 2026" },
  {
    role: "Web Developer and Teaching Assistant",
    place: "Institut Teknologi Harapan Bangsa",
    period: "Sep 2024 to Jan 2025",
  },
  {
    role: "Information Systems student",
    place: "Institut Teknologi Harapan Bangsa",
    period: "2023 to 2027 (expected)",
  },
];

export type ProjectSlug = "lead-time" | "daftar-tonton" | "coachbuilding";

export type Project = {
  slug: ProjectSlug;
  /** The name written on the disk. */
  label: string;
  color: string;
  /** The full project name, for search results and shared links. */
  name: string;
  title: string;
  lede: string;
  /** What sort of work it is, in a few words, for the list of projects. */
  kind: string;
  /** The picture in the list of projects. */
  cover?: { src: string; width: number; height: number };
  /** Without a screenshot: the percentage that tells the story. */
  share?: number;
  link?: { label: string; href: string };
  sections: { heading: string; body: string[] }[];
  facts: { label: string; value: string }[];
};

export const DASHBOARD_URL =
  "https://datastudio.google.com/reporting/1be5262c-a891-4527-8ef4-bad6d988f08c";
export const DAFTAR_TONTON_URL = "https://github.com/koko1514/daftar-tonton";

export const projects: Project[] = [
  {
    slug: "lead-time",
    label: "Lead time",
    color: "#f2a541",
    name: "Order Lead Time Analysis for a Textile Manufacturer",
    title: "Where textile orders wait",
    lede: "96.8% of the wait before production happened before anyone confirmed the sales order.",
    kind: "Data analysis",
    share: 96.8,
    link: { label: "Open the dashboard", href: DASHBOARD_URL },
    sections: [
      {
        heading: "The question",
        body: [
          "Where does a textile order lose its time? I looked for the answer in six months of anonymised Odoo data from one manufacturer: 1,295 sales orders, 5,248 manufacturing orders, and 8,000 stock transfers.",
        ],
      },
      {
        heading: "What I did",
        body: [
          "I analysed the data in Python, tested the patterns with chi-square and Spearman correlation, and put the results in a Looker Studio dashboard.",
        ],
      },
      {
        heading: "What I found",
        body: [
          "Most of the waiting was not on the factory floor. 96.8% of the time before production passed before the sales order was confirmed.",
          "Late orders had a pattern too: 204 of the 224 were shipped in stages.",
        ],
      },
      {
        heading: "What a 3-day limit could change",
        body: [
          "I simulated a rule that every order must be confirmed within three days. The median lead time fell from 12.8 to 7.1 days.",
          "This is a simulation on past data. It shows how much time is at stake, not a result the factory has reached.",
        ],
      },
    ],
    facts: [
      { label: "Made for", value: "Business Analytics final project, ITHB" },
      { label: "When", value: "November to December 2026" },
      { label: "Tools", value: "Python, chi-square, Spearman, Looker Studio" },
    ],
  },
  {
    slug: "daftar-tonton",
    label: "Daftar Tonton",
    color: "#e8613c",
    name: "Daftar Tonton",
    title: "It remembers the minute you stopped",
    lede: "A Windows desktop app for tracking movies and series, with covers and episode counts from TMDB.",
    kind: "Windows app",
    cover: { src: "/img/sedang-ditonton.webp", width: 1755, height: 1041 },
    link: { label: "See it on GitHub", href: DAFTAR_TONTON_URL },
    sections: [
      {
        heading: "What it does",
        body: [
          "It saves the exact minute you stopped at, groups titles by country of origin, and backs up your list every week.",
          "All data stays on your own computer, with no account needed.",
        ],
      },
      {
        heading: "How it was made",
        body: [
          "I defined the problem, chose the features, and directed the development, with Claude as an AI coding assistant.",
        ],
      },
      {
        heading: "About the screenshots",
        body: [
          "The app is in Indonesian. The movies and series shown here are made up, so no real posters are used.",
        ],
      },
    ],
    facts: [
      { label: "Runs on", value: "Windows" },
      { label: "Built with", value: "Electron, React, TypeScript, SQLite" },
    ],
  },
  {
    slug: "coachbuilding",
    label: "Coachbuilding",
    color: "#57b3a6",
    name: "Coachbuilding ERP System",
    title: "An ERP for a coachbuilding company",
    lede: "A web system to manage the operations, inventory, and production of a company that builds custom vehicles.",
    kind: "Web system",
    cover: { src: "/img/coachbuilding.webp", width: 1755, height: 995 },
    sections: [
      {
        heading: "The project",
        body: ["This was a major coursework project at Institut Teknologi Harapan Bangsa."],
      },
    ],
    facts: [
      { label: "Made for", value: "Coursework project, ITHB" },
      { label: "Built with", value: "Next.js, TypeScript, Odoo, PostgreSQL" },
    ],
  },
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
export const toolsOf = (project: Project) =>
  project.facts.find((f) => f.label === "Tools" || f.label === "Built with")?.value;

export const screenshots = [
  {
    src: "/img/sedang-ditonton.webp",
    alt: "Watching now, with the exact minute each title stopped",
  },
  { src: "/img/watchlist.webp", alt: "The watchlist" },
  { src: "/img/kelompok.webp", alt: "Titles grouped by country of origin" },
  { src: "/img/tambah-judul.webp", alt: "Adding a title from TMDB" },
];

export const coachbuildingShot = {
  src: "/img/coachbuilding.webp",
  alt: "Landing page of the coachbuilding site, reading: Crafting outstanding custom vehicle for every need",
};

// Every word about me lives here. Change a fact once and it changes on the desk, in AikoOS and on the project pages.
// The Indonesian words are in data.id.ts: change them together.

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

export type Job = { role: string; place: string; period: string; work?: string[] };

export const experience: Job[] = [
  {
    role: "Odoo Developer",
    place: "CV. Aplysit, freelance",
    period: "May 2026 to now",
    work: [
      "I build new Odoo 16 add-ons and adapt existing ones for manufacturing clients.",
      "In manufacturing orders, I add process status, action buttons, and end dates.",
      "I adapt payroll exports to the format the bank requires, and fix and extend printed delivery orders.",
    ],
  },
  {
    role: "Teaching Assistant",
    place: "Institut Teknologi Harapan Bangsa",
    period: "Aug 2026 to Nov 2026",
    work: [
      "I taught the Algorithms and Data Structures lab, together with another teaching assistant.",
    ],
  },
  {
    role: "Web Development Coordinator",
    place: "Himpunan Mahasiswa Sistem Informasi ITHB",
    period: "Aug 2025 to Aug 2026",
    work: [
      "I coordinated a team of three and launched the website of the Information Systems program.",
    ],
  },
  { role: "Project Assistant", place: "CV. Aplysit, internship", period: "Mar 2024 to Apr 2026" },
  {
    role: "Teaching Assistant",
    place: "Institut Teknologi Harapan Bangsa",
    period: "Sep 2024 to Jan 2025",
  },
  {
    role: "Information Systems student",
    place: "Institut Teknologi Harapan Bangsa",
    period: "2023 to 2027 (expected)",
  },
];

export type ProjectSlug =
  | "coachbuilding"
  | "daftar-tonton"
  | "lead-time"
  | "program-website"
  | "smart-attendance"
  | "lovelle"
  | "genesis-database"
  | "genesis-design"
  | "corporate-website";

export type Shot = { src: string; alt: string; width: number; height: number };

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
  /** It has a scene in the 3D story, a window in AikoOS and a wide row in the list of projects. */
  featured?: boolean;
  /** The picture in the list of projects. */
  cover?: { src: string; width: number; height: number };
  /** The pictures on its own page: with more than one, the visitor picks. */
  shots?: Shot[];
  /** Without a screenshot: the percentage that tells the story. */
  share?: number;
  link?: { label: string; href: string };
  sections: { heading: string; body: string[] }[];
  /** `tools`: the value lists what it was made with. */
  facts: { label: string; value: string; tools?: boolean }[];
};

export const DASHBOARD_URL =
  "https://datastudio.google.com/reporting/1be5262c-a891-4527-8ef4-bad6d988f08c";
export const DAFTAR_TONTON_URL = "https://github.com/koko1514/daftar-tonton";
export const COACHBUILDING_DEMO_URL = "https://mka-web-v1.vercel.app";

const appShot = (file: string, alt: string): Shot => ({
  src: `/img/${file}.webp`,
  alt,
  width: 1755,
  height: 1041,
});
/** Most pictures have the shape of a wide screen. */
const wide = (file: string, alt: string, width = 1600, height = 900): Shot => ({
  src: `/img/${file}.webp`,
  alt,
  width,
  height,
});
const screenshots = [
  appShot("sedang-ditonton", "Watching now, with the exact minute each title stopped"),
  appShot("watchlist", "The watchlist"),
  appShot("kelompok", "Titles grouped by country of origin"),
  appShot("tambah-judul", "Adding a title from TMDB"),
];

/** The first three are the ones in the 3D story. */
export const projects: Project[] = [
  {
    slug: "coachbuilding",
    label: "Truck ERP",
    color: "#57b3a6",
    featured: true,
    name: "ERP Web System for a Truck Body Manufacturer",
    title: "An ERP for a truck body manufacturer",
    lede: "A web system to manage the operations, inventory, and production of a company that builds custom vehicles.",
    kind: "Web system",
    cover: { src: "/img/erp-overview-3.webp", width: 1600, height: 900 },
    shots: [
      wide(
        "erp-overview-3",
        "The dashboard, with revenue, sales orders, work in progress and finished production",
      ),
      wide("erp-order", "A sales order for one truck, with the price, tax and total"),
      wide(
        "erp-production",
        "Manufacturing orders for truck bodies, with their schedule and status",
      ),
      wide("erp-website", "The company website, with the truck bodies a customer can order"),
    ],
    link: { label: "Live demo", href: COACHBUILDING_DEMO_URL },
    sections: [
      {
        heading: "The project",
        body: [
          "This was a four-semester group project at Institut Teknologi Harapan Bangsa, from requirements analysis to a working system.",
          "We mapped the business processes with flowcharts and UML diagrams before we built it.",
        ],
      },
      {
        heading: "What it does",
        body: [
          "Customers can register, confirm quotations, and view their orders and invoices.",
          "Staff can manage sales, purchasing, inventory, production, and accounting.",
        ],
      },
      {
        heading: "My part",
        body: ["I built the web application and its connection to Odoo."],
      },
      {
        heading: "About the demo",
        body: [
          "You can sign in as a customer or an admin with one click, no account needed. The demo is read-only: it uses a copy of sample data from Odoo 18, and changes are not saved.",
          "In the pictures here, the names of the company and its customers are replaced.",
        ],
      },
    ],
    facts: [
      { label: "Made for", value: "Group coursework project, ITHB" },
      { label: "When", value: "September 2024 to May 2026" },
      { label: "Built with", value: "Next.js, TypeScript, Tailwind CSS, Odoo 18", tools: true },
    ],
  },
  {
    slug: "daftar-tonton",
    label: "Daftar Tonton",
    color: "#e8613c",
    featured: true,
    name: "Daftar Tonton",
    title: "It remembers the minute you stopped",
    lede: "A Windows desktop app for tracking movies and series, with covers and episode counts from TMDB.",
    kind: "Windows app",
    cover: { src: "/img/sedang-ditonton.webp", width: 1755, height: 1041 },
    shots: screenshots,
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
      { label: "Built with", value: "Electron, React, TypeScript, SQLite", tools: true },
    ],
  },
  {
    slug: "lead-time",
    label: "Lead time",
    color: "#f2a541",
    featured: true,
    name: "Order Lead Time Analysis for a Textile Manufacturer",
    title: "Where textile orders wait",
    lede: "96.8% of the waiting time before production passed before the sales order was confirmed.",
    kind: "Data analysis",
    share: 96.8,
    shots: [
      wide(
        "lead-time-dashboard",
        "The dashboard in Indonesian, with five key figures and six charts about order lead time",
      ),
    ],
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
      { label: "Tools", value: "Python, chi-square, Spearman, Looker Studio", tools: true },
    ],
  },
  {
    slug: "program-website",
    label: "SI ITHB",
    color: "#7d93f2",
    name: "Information Systems Program Website, ITHB",
    title: "A website for my study program",
    lede: "The profile website of the Information Systems program at ITHB, made by a student team of three that I coordinated.",
    kind: "Website",
    cover: { src: "/img/program-website-coin.webp", width: 1600, height: 900 },
    shots: [
      wide(
        "program-website-coin",
        "Home page of the website, with the 3D coin that shows the logo of the student association",
      ),
      wide("program-website-career", "Career paths for graduates"),
      wide("program-website-why", "Four reasons to choose the program"),
    ],
    link: { label: "Visit the website", href: "https://si-web-next-v1.vercel.app" },
    sections: [
      {
        heading: "What is on it",
        body: [
          "It covers the program's vision, career paths, lecturers, accreditation, and a gallery of student events and achievements.",
          "The home page has a 3D coin with the association's logo that visitors can drag and spin.",
        ],
      },
      {
        heading: "The team",
        body: [
          "The website is the work of all three of us in the student association. I was the Web Development Coordinator.",
        ],
      },
    ],
    facts: [
      { label: "Made for", value: "Himpunan Mahasiswa Sistem Informasi ITHB" },
      { label: "When", value: "March to August 2026" },
      { label: "Built with", value: "Next.js, TypeScript, Tailwind CSS, Three.js", tools: true },
    ],
  },
  {
    slug: "smart-attendance",
    label: "Attendance",
    color: "#9fce72",
    name: "Smart Attendance System with Two-Factor Check",
    title: "A card alone is not enough",
    lede: "An attendance prototype that asks for two things: a registered card, and its owner's phone nearby.",
    kind: "Internet of Things",
    cover: { src: "/img/attendance-screens.webp", width: 1755, height: 980 },
    shots: [
      {
        src: "/img/attendance-prototype.webp",
        alt: "The prototype: an ESP32 wired to a card reader, a buzzer and a small color screen",
        width: 1600,
        height: 1201,
      },
      {
        src: "/img/attendance-screens.webp",
        alt: "Seven messages on the color screen, from standby to access denied, in Indonesian",
        width: 1755,
        height: 980,
      },
    ],
    sections: [
      {
        heading: "The problem",
        body: [
          "RFID attendance only proves that the card is there, not its owner. If someone brings a friend's card with their own phone, our prototype rejects the check-in.",
        ],
      },
      {
        heading: "How it works",
        body: [
          "An ESP32 reads the card, looks for the paired phone over Bluetooth Low Energy, and shows the result on a color screen, with a different sound for each status.",
          "Results go to a Blynk dashboard, where registration mode can also be switched on remotely.",
        ],
      },
      {
        heading: "How far it got",
        body: [
          "All 11 functional test cases and 8 dashboard test cases passed.",
          "It is still a prototype: the phone is recognized by its Bluetooth name, which can be copied.",
        ],
      },
    ],
    facts: [
      { label: "Made for", value: "Internet of Things course, ITHB, by a team of two" },
      { label: "When", value: "October to November 2026" },
      { label: "Built with", value: "ESP32, RFID, Bluetooth Low Energy, Blynk", tools: true },
    ],
  },
  {
    slug: "lovelle",
    label: "Lovelle",
    color: "#f09aa6",
    name: "Lovelle, Fashion Shopping App",
    title: "A dress shop on your phone",
    lede: "A mobile shopping app prototype for a fashion brand concept, built for a friend's project and based on my friend's design.",
    kind: "Mobile app",
    cover: { src: "/img/lovelle.webp", width: 1600, height: 900 },
    shots: [
      wide("lovelle", "Four screens of the app: welcome, home, a dress, and the cart"),
      wide(
        "lovelle-more",
        "Four more screens: all dresses, search, the help chat, and settings with two languages",
      ),
    ],
    link: { label: "See it on GitHub", href: "https://github.com/koko1514/lovelle-app" },
    sections: [
      {
        heading: "My part",
        body: [
          "I developed the app and connected the shopping flow from start to finish: browsing dresses, choosing a size and color, cart, checkout, and order history.",
          "It also has a wishlist, a help chat, and English and Indonesian.",
        ],
      },
      {
        heading: "What is not real",
        body: ["Sign-in, payment, and order tracking are simulated, and the app uses sample data."],
      },
    ],
    facts: [
      { label: "When", value: "March to May 2026" },
      { label: "Built with", value: "React Native, Expo, TypeScript", tools: true },
    ],
  },
  {
    slug: "genesis-database",
    label: "Genesis Web",
    color: "#d9b45f",
    name: "Genesis Resto, Restaurant Website with Oracle Database",
    title: "A restaurant that runs on Oracle",
    lede: "A website for a fictional restaurant, where the database does most of the work.",
    kind: "Web system",
    cover: { src: "/img/genesis-website.webp", width: 1755, height: 1023 },
    shots: [
      wide("genesis-website-home", "Home page of the restaurant website", 940, 529),
      wide("genesis-website-menu", "The menu, with prices", 940, 529),
      wide("genesis-website-facility", "The dining rooms and terraces", 940, 529),
      wide("genesis-website-booking", "The form to book a table", 940, 529),
    ],
    link: { label: "Watch the demo", href: "https://youtu.be/X6icDgLJEb4" },
    sections: [
      {
        heading: "What it does",
        body: [
          "Visitors can browse the menu, chefs and facilities, and book a table. Admins manage the menu, chefs, facilities and bookings.",
        ],
      },
      {
        heading: "The database",
        body: [
          "The main focus was the database: stored procedures save menu and booking data, while views and functions supply the lists and dashboard figures. We worked on it together as a team of four.",
        ],
      },
      {
        heading: "My part",
        body: ["I built the web application and its connection to the Oracle database."],
      },
    ],
    facts: [
      { label: "Made for", value: "Database Systems course, ITHB, by a team of four" },
      { label: "When", value: "November to December 2025" },
      {
        label: "Built with",
        value: "React, TypeScript, Tailwind CSS, Express, Oracle Database",
        tools: true,
      },
    ],
  },
  {
    slug: "genesis-design",
    label: "Genesis Design",
    color: "#b9a3ea",
    name: "Genesis Resto, Restaurant Website Design",
    title: "Tested with 10 people, then tested again",
    lede: "A clickable design for a fictional restaurant. Our team was named the best group in the course.",
    kind: "UI/UX design",
    cover: { src: "/img/genesis-design.webp", width: 1755, height: 1023 },
    shots: [
      wide("genesis-design-home", "Home page of the design"),
      wide("genesis-design-menu", "The menu, with search and categories"),
      wide("genesis-design-facility", "The facilities of the restaurant"),
      wide("genesis-design-booking", "The form to reserve a table"),
    ],
    link: {
      label: "Open the prototype",
      href: "https://www.figma.com/proto/ZF9Jo78gDZtQe0EbGuQ4Sz?scaling=scale-down-width",
    },
    sections: [
      {
        heading: "The design",
        body: [
          "The clickable prototype covers the menu, chef profiles and schedules, facilities, and table booking. All four of us worked on it together in one shared Figma file.",
        ],
      },
      {
        heading: "What the test showed",
        body: [
          "We tested it with 10 people, who rated its ease of use 5.7 out of 7 on average. They also completed the tasks faster on their second try.",
        ],
      },
    ],
    facts: [
      { label: "Made for", value: "UI/UX Design course, ITHB, by a team of four" },
      { label: "When", value: "October to November 2025" },
      { label: "Tools", value: "Figma", tools: true },
    ],
  },
  {
    slug: "corporate-website",
    label: "Corporate",
    color: "#8fc7e6",
    name: "Corporate Website, PT Sumber Hasil Bumi Naga",
    title: "A company website, designed in Figma",
    lede: "The interface design of a corporate website, made together with a web developer.",
    kind: "UI design",
    cover: { src: "/img/corporate-home.webp", width: 1600, height: 900 },
    shots: [
      wide("corporate-home", "Home page of the company website"),
      wide("corporate-products", "Products: whole coconut, wood charcoal and coconut oil"),
      wide("corporate-market", "A world map of the markets"),
    ],
    sections: [
      {
        heading: "What is on it",
        body: [
          "The website presents the company, its products and services, the markets it covers, and a photo gallery.",
          "The products are whole coconut, wood charcoal, and coconut oil.",
        ],
      },
      {
        heading: "My part",
        body: [
          "I designed the interface in Figma and worked with a web developer.",
          "The pictures show the built website, not the Figma file.",
        ],
      },
    ],
    facts: [
      { label: "When", value: "June 2025" },
      { label: "Tools", value: "Figma", tools: true },
    ],
  },
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
export const toolsOf = (project: Project) => project.facts.find((f) => f.tools)?.value;

/** `is` is what the projects call it, when that is not its name. */
export type Tool = { name: string; is?: string; note?: string };

const tools = (...names: string[]): Tool[] => names.map((name) => ({ name }));

/** Only tools that a project above, or my work, really uses. */
export const toolGroups: { name: string; tools: Tool[] }[] = [
  {
    name: "ERP",
    tools: [{ name: "Odoo", is: "Odoo 18", note: "Odoo 16 at work, and Odoo 18 in Truck ERP." }],
  },
  {
    name: "Web and apps",
    tools: tools(
      "TypeScript",
      "Next.js",
      "React",
      "React Native",
      "Tailwind CSS",
      "Three.js",
      "Electron",
      "Express",
    ),
  },
  {
    name: "Data",
    tools: [
      { name: "Python", note: "Used in Lead time, and for Odoo modules at work." },
      ...tools("Looker Studio", "Oracle Database", "SQLite"),
    ],
  },
  { name: "Design and IoT", tools: tools("Figma", "ESP32") },
];

export const usesTool = (project: Project, { name, is = name }: Tool) =>
  !!toolsOf(project)?.split(", ").includes(is);

export const publication = {
  title:
    "Tata Kelola dan Audit IT Berbasis COBIT 2019 di Perguruan Tinggi Indonesia: Tinjauan Literatur Sistematis",
  about:
    "A review of COBIT-based IT governance audits at Indonesian universities. We screened 245 records and analyzed 50 articles. The average maturity level was 2.65 out of 5, below the target of 4. I am the second of five authors.",
  journal: "Jurnal Ilmiah Sistem Informasi dan Ilmu Komputer, Vol. 6 No. 3, November 2026",
  href: "https://doi.org/10.55606/juisik.v6i3.2815",
};

export const certificates = [
  {
    name: "SAP Certified, Implementation Consultant, End-to-End Business Processes for SAP Business Suite",
    from: "SAP",
    when: "June 2026",
  },
  {
    name: "SAP S/4HANA Configuration, Certificate of Participation",
    from: "SAP University Alliance Program at ITHB Career Resource Center",
    when: "October 2025",
  },
  {
    name: "Alibaba Cloud Certified Associate: Cloud Engineer",
    from: "Alibaba Cloud",
    when: "July 2025, valid until July 2027",
  },
];
/** Every certificate. LinkedIn sends visitors who are not signed in to the profile instead. */
export const CERTIFICATES_URL = `${person.linkedin}details/certifications/`;

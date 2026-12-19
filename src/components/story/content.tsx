import Link from "next/link";
import { DAFTAR_TONTON_URL, DASHBOARD_URL, person } from "@/lib/data";
import Icon from "../Icon";
import SoundButton from "./SoundButton";

type Caption = {
  /** Screens inside the computer between which the words are on show. */
  from: number;
  to: number;
  /** How much of the window the words may take: the poster scenes need room. */
  width?: "slim" | "thin";
  title: string;
  body?: React.ReactNode;
};

export const captions: Caption[] = [
  { from: 0.15, to: 1.25, title: "An order comes in. Then it waits." },
  {
    from: 1.45,
    to: 2.9,
    title: "96.8% of the wait came before anyone confirmed the order.",
    body: <p>Measured on the time before production starts.</p>,
  },
  { from: 3.3, to: 4.35, title: "What if every order were confirmed within three days?" },
  {
    from: 4.95,
    to: 6.05,
    title: "The simulation cuts it to 7.1 days.",
    body: (
      <>
        <p>
          My Business Analytics final project, on 1,295 anonymised sales orders from a textile
          manufacturer.
        </p>
        <Link href="/projects/lead-time">
          <Icon name="page" />
          Read the project
        </Link>
        <a href={DASHBOARD_URL} target="_blank">
          <Icon name="chart" />
          Open the dashboard
        </a>
      </>
    ),
  },
  { from: 6.7, to: 7.65, width: "slim", title: "So many titles. Where did I stop?" },
  { from: 7.85, to: 8.85, width: "thin", title: "First, sort them by country." },
  {
    from: 9.1,
    to: 10.45,
    width: "slim",
    title: "Then remember the exact minute.",
    body: (
      <>
        <p>
          Daftar Tonton is a Windows app. I defined the problem, chose the features, and directed
          the development, with Claude as an AI coding assistant.
        </p>
        <Link href="/projects/daftar-tonton">
          <Icon name="page" />
          Read the project
        </Link>
        <a href={DAFTAR_TONTON_URL} target="_blank">
          <Icon name="github" />
          See it on GitHub
        </a>
      </>
    ),
  },
  {
    from: 11,
    to: 12.25,
    title: "Outside work, I love EDM and DJ music.",
    body: <SoundButton off="Turn the sound on" on="Pause the sound" />,
  },
  {
    from: 13.85,
    to: 15.45,
    width: "slim",
    title: "Hi, I'm Aiko.",
    body: (
      <>
        <p>{person.intro}</p>
        <a href={person.linkedin} target="_blank">
          <Icon name="linkedin" />
          Message me on LinkedIn
        </a>
        <a href={`mailto:${person.email}`}>
          <Icon name="mail" />
          Email me
        </a>
      </>
    ),
  },
];

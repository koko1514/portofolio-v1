import Link from "next/link";
import { COACHBUILDING_DEMO_URL, DAFTAR_TONTON_URL, DASHBOARD_URL } from "@/lib/data";
import type { Speech } from "@/lib/speech";
import Icon from "../Icon";
import SoundButton from "./SoundButton";
import { TOOLS } from "./timeline";

type Caption = {
  /** Screens inside the computer between which the words are on show. */
  from: number;
  to: number;
  /** How much of the window the words may take: the poster scenes need room. */
  width?: "slim" | "thin";
  title: string;
  body?: React.ReactNode;
};

export const captionsIn = ({ t, person, to }: Speech): Caption[] => [
  { from: -5.85, to: -4.65, title: t.story.truck },
  { from: -4.45, to: -3.05, title: t.story.modules },
  {
    from: -2.7,
    to: -0.95,
    width: "slim",
    title: t.story.erp,
    body: (
      <>
        <p>{t.story.erpBody}</p>
        <Link href={to("/projects/coachbuilding")}>
          <Icon name="page" />
          {t.readProject}
        </Link>
        <a href={COACHBUILDING_DEMO_URL} target="_blank">
          <Icon name="desktop" />
          {t.liveDemo}
        </a>
      </>
    ),
  },
  { from: 0.15, to: 1.25, title: t.story.order },
  {
    from: 1.45,
    to: 2.9,
    title: t.story.wait,
    body: <p>{t.story.waitBody}</p>,
  },
  { from: 3.3, to: 4.35, title: t.story.whatIf },
  {
    from: 4.95,
    to: 6.05,
    title: t.story.cut,
    body: (
      <>
        <p>{t.story.cutBody}</p>
        <Link href={to("/projects/lead-time")}>
          <Icon name="page" />
          {t.readProject}
        </Link>
        <a href={DASHBOARD_URL} target="_blank">
          <Icon name="chart" />
          {t.openDashboard}
        </a>
      </>
    ),
  },
  { from: 6.7, to: 7.65, width: "slim", title: t.story.titles },
  { from: 7.85, to: 8.85, width: "thin", title: t.story.sort },
  {
    from: 9.1,
    to: 10.45,
    width: "slim",
    title: t.story.minute,
    body: (
      <>
        <p>{t.story.minuteBody}</p>
        <Link href={to("/projects/daftar-tonton")}>
          <Icon name="page" />
          {t.readProject}
        </Link>
        <a href={DAFTAR_TONTON_URL} target="_blank">
          <Icon name="github" />
          {t.onGitHub}
        </a>
      </>
    ),
  },
  {
    from: 11,
    to: 12.25,
    title: t.outsideWork,
    body: <SoundButton off={t.story.soundOn} on={t.story.soundOff} />,
  },
  {
    from: 13.85,
    to: 15.45,
    width: "slim",
    title: `${t.hello}.`,
    body: (
      <>
        <p>{person.intro}</p>
        <a href={person.linkedin} target="_blank">
          <Icon name="linkedin" />
          {t.linkedIn}
        </a>
        <a href={`mailto:${person.email}`}>
          <Icon name="mail" />
          {t.emailMe}
        </a>
      </>
    ),
  },
  {
    from: 16.4,
    to: 15.6 + TOOLS,
    width: "slim",
    title: t.story.toolbox,
    body: <p>{t.story.toolboxBody}</p>,
  },
  {
    from: 16.45 + TOOLS,
    to: 18.85 + TOOLS,
    title: t.story.library,
    body: (
      <>
        <p>{t.story.libraryBody}</p>
        <Link href={to("/projects")}>
          <Icon name="folder" />
          {t.story.allProjects}
        </Link>
      </>
    ),
  },
];

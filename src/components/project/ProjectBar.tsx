"use client";

import Link from "next/link";
import { useSpeech } from "@/lib/use-speech";
import ContactMenu from "../ContactMenu";
import Icon from "../Icon";
import LangSwitch from "../LangSwitch";
import MusicToggle from "../MusicToggle";
import BackLink from "./BackLink";
import "./project-bar.css";

/** The bar above the project list and every project page. */
export default function ProjectBar({ onList }: { onList?: boolean }) {
  const { t, to } = useSpeech();
  return (
    <header className="project-bar">
      <BackLink />
      <nav>
        <Link href={to("/projects")} aria-current={onList ? "page" : undefined}>
          <Icon name="folder" />
          {t.projects}
        </Link>
        <ContactMenu />
        <LangSwitch />
        <MusicToggle />
      </nav>
    </header>
  );
}

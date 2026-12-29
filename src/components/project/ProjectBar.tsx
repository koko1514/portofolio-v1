import Link from "next/link";
import ContactMenu from "../ContactMenu";
import Icon from "../Icon";
import MusicToggle from "../MusicToggle";
import BackLink from "./BackLink";
import "./project-bar.css";

/** The bar above the project list and every project page. */
export default function ProjectBar({ onList }: { onList?: boolean }) {
  return (
    <header className="project-bar">
      <BackLink />
      <nav>
        <Link href="/projects" aria-current={onList ? "page" : undefined}>
          <Icon name="folder" />
          Projects
        </Link>
        <ContactMenu />
        <MusicToggle />
      </nav>
    </header>
  );
}

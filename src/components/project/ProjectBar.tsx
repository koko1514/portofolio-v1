import Link from "next/link";
import ContactMenu from "../ContactMenu";
import "./project-bar.css";

/** The bar above the project list and every project page. */
export default function ProjectBar({ onList }: { onList?: boolean }) {
  return (
    <header className="project-bar">
      <Link href="/#desktop">
        <span>Back to </span>AikoOS
      </Link>
      <nav>
        <Link href="/projects" aria-current={onList ? "page" : undefined}>
          Projects
        </Link>
        <ContactMenu />
      </nav>
    </header>
  );
}

import Link from "next/link";
import { person } from "@/lib/data";
import "./project-bar.css";

/** The bar above the project list and every project page. */
export default function ProjectBar({ onList }: { onList?: boolean }) {
  return (
    <header className="project-bar">
      <Link href="/#desktop">
        <span>Back to </span>Aiko OS
      </Link>
      <nav>
        <Link href="/projects" aria-current={onList ? "page" : undefined}>
          Projects
        </Link>
        <a href={person.github}>GitHub</a>
        <a href={person.linkedin}>LinkedIn</a>
      </nav>
    </header>
  );
}

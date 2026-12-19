import type { Metadata } from "next";
import Link from "next/link";
import Cover from "@/components/project/Cover";
import Disk from "@/components/project/Disk";
import ProjectBar from "@/components/project/ProjectBar";
import { person, projects, toolsOf } from "@/lib/data";
import "./projects.css";

const title = "Projects";
const description = `Every project in the portfolio of ${person.shortName}, with what it does and how it was made.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/projects" },
  openGraph: { type: "website", url: "/projects", title, description },
};

export default function ProjectsPage() {
  return (
    <div className="projects">
      <ProjectBar onList />
      <main>
        <div className="projects-head">
          <h1>Projects</h1>
          <p>Everything on my disks so far. Pick one to see what it does and how I made it.</p>
        </div>
        <ul>
          {projects.map((p) => (
            <li key={p.slug} style={{ "--c": p.color } as React.CSSProperties}>
              <Link href={`/projects/${p.slug}`}>
                <div className="projects-words">
                  <span>{p.kind}</span>
                  <h2>{p.name}</h2>
                  <p>{p.lede}</p>
                  <p className="projects-tools">{toolsOf(p)}</p>
                </div>
                <div className="projects-picture">
                  <Disk label={p.label} color={p.color} />
                  <Cover project={p} sizes="(max-width: 860px) 100vw, 46vw" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

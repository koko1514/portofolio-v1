import type { Metadata } from "next";
import Link from "next/link";
import Credentials from "@/components/project/Credentials";
import Cover from "@/components/project/Cover";
import Disk from "@/components/project/Disk";
import ProjectBar from "@/components/project/ProjectBar";
import Toolbox from "@/components/project/Toolbox";
import { person, projects, toolsOf } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import "./projects.css";

const title = "Projects";
const description = `Every project in the portfolio of ${person.shortName}, with what it does and how it was made.`;

export const metadata: Metadata = {
  title,
  ...pageMetadata("/projects", title, description),
};

export default function ProjectsPage() {
  return (
    <div className="projects">
      <ProjectBar onList />
      <main>
        <div className="projects-head">
          <h1>Projects</h1>
          <p>Everything on my disks so far. Pick one to see what it does and how I made it.</p>
          <p>
            At work, I build Odoo modules for manufacturing companies.{" "}
            <Link href="/#about">Read more about my work</Link>
          </p>
          <ul className="shelf">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`} aria-label={p.name}>
                  <Disk label={p.label} color={p.color} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <ul className="projects-large">
          {projects
            .filter((p) => p.featured)
            .map((p) => (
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
        <section className="projects-more">
          <h2>More projects</h2>
          <ul>
            {projects
              .filter((p) => !p.featured)
              .map((p) => (
                <li key={p.slug} style={{ "--c": p.color } as React.CSSProperties}>
                  <Link href={`/projects/${p.slug}`}>
                    <Cover
                      project={p}
                      sizes="(max-width: 620px) 100vw, (max-width: 1000px) 50vw, 31vw"
                    />
                    <span>{p.kind}</span>
                    <h3>{p.name}</h3>
                    <p>{p.lede}</p>
                    <p className="projects-tools">{toolsOf(p)}</p>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
        <section className="projects-with">
          <h2>What I work with</h2>
          <p>Pick a tool to see the projects I used it in.</p>
          <Toolbox />
        </section>
        <section className="projects-extra">
          <h2>Paper and certificates</h2>
          <Credentials />
        </section>
      </main>
    </div>
  );
}

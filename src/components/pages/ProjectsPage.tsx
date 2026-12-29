import type { Metadata } from "next";
import Link from "next/link";
import Credentials from "@/components/project/Credentials";
import Cover from "@/components/project/Cover";
import Disk from "@/components/project/Disk";
import ProjectBar from "@/components/project/ProjectBar";
import Toolbox from "@/components/project/Toolbox";
import { toolsOf } from "@/lib/data";
import type { Lang } from "@/lib/lang";
import { pageMetadata } from "@/lib/seo";
import { SPEECH } from "@/lib/speech";
import "./projects.css";

export function projectsMetadata(lang: Lang): Metadata {
  const { t, person } = SPEECH[lang];
  const title = t.projects;
  const description = t.list.description(person.shortName);
  return { title, ...pageMetadata(lang, "/projects", title, description) };
}

export default function ProjectsPage({ lang }: { lang: Lang }) {
  const { t, projects, to } = SPEECH[lang];
  return (
    <div className="projects" lang={lang}>
      <ProjectBar onList />
      <main>
        <div className="projects-head">
          <h1>{t.projects}</h1>
          <p>{t.list.intro}</p>
          <p>
            {t.list.atWork} <Link href={to("/#about")}>{t.list.moreWork}</Link>
          </p>
          <ul className="shelf">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link href={to(`/projects/${p.slug}`)} aria-label={p.name}>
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
                <Link href={to(`/projects/${p.slug}`)}>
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
          <h2>{t.list.more}</h2>
          <ul>
            {projects
              .filter((p) => !p.featured)
              .map((p) => (
                <li key={p.slug} style={{ "--c": p.color } as React.CSSProperties}>
                  <Link href={to(`/projects/${p.slug}`)}>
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
          <h2>{t.workWith}</h2>
          <p>{t.pickTool}</p>
          <Toolbox />
        </section>
        <section className="projects-extra">
          <h2>{t.list.extra}</h2>
          <Credentials lang={lang} />
        </section>
      </main>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Cloth from "@/components/project/Cloth";
import Disk from "@/components/project/Disk";
import ProjectBar from "@/components/project/ProjectBar";
import Screenshots from "@/components/project/Screenshots";
import { projectIn } from "@/lib/content";
import type { Lang } from "@/lib/lang";
import { pageMetadata, projectData } from "@/lib/seo";
import { SPEECH } from "@/lib/speech";
import "./project.css";

export type ProjectProps = { params: Promise<{ slug: string }> };

export function projectMetadata(lang: Lang, slug: string): Metadata {
  const { name, lede } = projectIn(lang, slug)!;
  return { title: name, ...pageMetadata(lang, `/projects/${slug}`, name, lede, "article") };
}

export default function ProjectPage({ lang, slug }: { lang: Lang; slug: string }) {
  const { t, projects, to } = SPEECH[lang];
  const project = projectIn(lang, slug)!;
  const { shots } = project;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  return (
    <div className="project" lang={lang} style={{ "--c": project.color } as React.CSSProperties}>
      <JsonLd data={projectData(project, lang, t.projects)} />
      <ProjectBar />

      <main>
        <div className="project-head">
          <div>
            <h1>{project.title}</h1>
            <p>{project.lede}</p>
            {project.link && (
              <a className="project-link" href={project.link.href} target="_blank">
                {project.link.label}
              </a>
            )}
          </div>
          <Disk label={project.label} color={project.color} />
        </div>

        {(shots || project.share) && (
          <div className="project-visual">
            {project.share && <Cloth />}
            {shots && <Screenshots shots={shots} />}
          </div>
        )}

        <div className="project-body">
          <div>
            {project.sections.map((s) => (
              <section key={s.heading}>
                <h2>{s.heading}</h2>
                {s.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </section>
            ))}
          </div>
          <dl>
            {project.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </main>

      <Link
        className="project-next"
        href={to(`/projects/${next.slug}`)}
        style={{ "--c": next.color } as React.CSSProperties}
      >
        <span>
          {t.project.next}
          <b>{next.title}</b>
        </span>
        <Disk label={next.label} color={next.color} />
      </Link>
    </div>
  );
}

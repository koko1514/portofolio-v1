import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Cloth from "@/components/project/Cloth";
import Disk from "@/components/project/Disk";
import ProjectBar from "@/components/project/ProjectBar";
import Screenshots from "@/components/project/Screenshots";
import { coachbuildingShot, projectBySlug, projects, type ProjectSlug } from "@/lib/data";
import { pageMetadata, projectData } from "@/lib/seo";
import "./project.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = projectBySlug((await params).slug)!;
  return {
    title: project.name,
    ...pageMetadata(`/projects/${project.slug}`, project.name, project.lede, "article"),
  };
}

const visuals: Record<ProjectSlug, React.ReactNode> = {
  "lead-time": <Cloth />,
  "daftar-tonton": <Screenshots />,
  coachbuilding: (
    <Image
      className="shot"
      src={coachbuildingShot.src}
      alt={coachbuildingShot.alt}
      width={1755}
      height={995}
      sizes="(max-width: 1180px) 100vw, 1120px"
      priority
    />
  ),
};

export default async function ProjectPage({ params }: Props) {
  const project = projectBySlug((await params).slug)!;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  return (
    <div className="project" style={{ "--c": project.color } as React.CSSProperties}>
      <JsonLd data={projectData(project)} />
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

        <div className="project-visual">{visuals[project.slug]}</div>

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
        href={`/projects/${next.slug}`}
        style={{ "--c": next.color } as React.CSSProperties}
      >
        <span>
          Next disk<b>{next.title}</b>
        </span>
        <Disk label={next.label} color={next.color} />
      </Link>
    </div>
  );
}

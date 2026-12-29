import Link from "next/link";
import Icon from "@/components/Icon";
import Cover from "@/components/project/Cover";
import type { Project } from "@/lib/data";
import { useSpeech } from "@/lib/use-speech";
import { isProgram, type ProgramId } from "../registry";

/** The folder with every project. The largest ones open in a window, the others on their own page. */
export default function Projects({ onOpen }: { onOpen: (id: ProgramId) => void }) {
  const { t, projects, to } = useSpeech();
  const picture = (p: Project) => (
    <>
      <Cover project={p} sizes="(max-width: 760px) 50vw, 220px" />
      <b>{p.name}</b>
      <span>{p.kind}</span>
    </>
  );
  return (
    <>
      <ul className="folder">
        {projects.map((p) => {
          const { slug } = p;
          return (
            <li key={slug} style={{ "--c": p.color } as React.CSSProperties}>
              {isProgram(slug) ? (
                <button onClick={() => onOpen(slug)}>{picture(p)}</button>
              ) : (
                <Link href={to(`/projects/${slug}`)}>{picture(p)}</Link>
              )}
            </li>
          );
        })}
      </ul>
      <div className="actions">
        <Link href={to("/projects")}>
          <Icon name="folder" />
          {t.os.onOnePage}
        </Link>
      </div>
    </>
  );
}

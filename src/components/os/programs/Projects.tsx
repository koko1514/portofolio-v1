import Link from "next/link";
import Icon from "@/components/Icon";
import Cover from "@/components/project/Cover";
import { projects, toolsOf, type ProjectSlug } from "@/lib/data";

/** The folder with every project. Each one opens its own window. */
export default function Projects({ onOpen }: { onOpen: (slug: ProjectSlug) => void }) {
  return (
    <>
      <ul className="folder">
        {projects.map((p) => (
          <li key={p.slug}>
            <button onClick={() => onOpen(p.slug)}>
              <Cover project={p} sizes="180px" />
              <span>
                <b>{p.name}</b>
                {p.kind}
                <small>{toolsOf(p)}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="actions">
        <Link href="/projects">
          <Icon name="folder" />
          See them on one page
        </Link>
      </div>
    </>
  );
}

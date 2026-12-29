import Image from "next/image";
import type { Project } from "@/lib/data";
import { STRIPES } from "@/lib/palette";
import "./cover.css";

/** The picture of a project in a list: a screenshot, its most important percentage as a length of cloth, or only its name. */
export default function Cover({ project, sizes }: { project: Project; sizes: string }) {
  const { cover, share, label, color } = project;
  if (cover) return <Image className="cover" {...cover} alt="" sizes={sizes} />;
  if (!share)
    return (
      <div
        className="cover is-disk"
        style={{ "--c": color } as React.CSSProperties}
        aria-hidden="true"
      >
        <b>{label}</b>
      </div>
    );
  return (
    <div className="cover is-cloth" aria-hidden="true">
      <b>{share}%</b>
      {STRIPES.map((c) => (
        <i key={c} style={{ background: c, width: `${share}%` }} />
      ))}
    </div>
  );
}

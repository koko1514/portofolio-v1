import Image from "next/image";
import type { Project } from "@/lib/data";
import { STRIPES } from "@/lib/palette";
import "./cover.css";

/** The picture of a project in a list: a screenshot, or its most important percentage as a length of cloth. */
export default function Cover({ project, sizes }: { project: Project; sizes: string }) {
  const { cover, share } = project;
  if (cover) return <Image className="cover" {...cover} alt="" sizes={sizes} />;
  return (
    <div className="cover is-cloth" aria-hidden="true">
      {share && <b>{share}%</b>}
      {STRIPES.map((c) => (
        <i key={c} style={{ background: c, width: `${share ?? 100}%` }} />
      ))}
    </div>
  );
}

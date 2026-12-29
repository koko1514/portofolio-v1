"use client";

import Image from "next/image";
import type { Project } from "@/lib/data";
import { decimal } from "@/lib/lang";
import { STRIPES } from "@/lib/palette";
import { useSpeech } from "@/lib/use-speech";
import "./cover.css";

/** The picture of a project in a list: a screenshot, its most important percentage as a length of cloth, or only its name. */
export default function Cover({ project, sizes }: { project: Project; sizes: string }) {
  const { lang } = useSpeech();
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
      <b>{decimal(share, lang)}%</b>
      {STRIPES.map((c) => (
        <i key={c} style={{ background: c, width: `${share}%` }} />
      ))}
    </div>
  );
}

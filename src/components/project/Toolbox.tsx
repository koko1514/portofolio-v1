"use client";

import Link from "next/link";
import { useState } from "react";
import { usesTool } from "@/lib/data";
import { useSpeech } from "@/lib/use-speech";
import Disk from "./Disk";
import ToolLogo from "./ToolLogo";
import "./toolbox.css";

/** Pick a tool, and the disks of the projects made with it come up. */
export default function Toolbox({ first = "Odoo" }: { first?: string }) {
  const { t, lang, projects, toolGroups, to } = useSpeech();
  const [name, setName] = useState(first);
  const tool = toolGroups.flatMap((g) => g.tools).find((x) => x.name === name)!;
  const used = projects.filter((p) => usesTool(p, tool));
  return (
    <div className="toolbox">
      <div className="toolbox-tools">
        {toolGroups.map((group) => (
          <div key={group.name} role="group" aria-label={group.name}>
            <h3>{group.name}</h3>
            <div>
              {group.tools.map((x) => (
                <button key={x.name} aria-pressed={x === tool} onClick={() => setName(x.name)}>
                  <ToolLogo name={x.name} />
                  {x.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p aria-live="polite">
        <b>{tool.name}</b>
        {tool.note ?? t.usedIn(new Intl.ListFormat(lang).format(used.map((p) => p.label)))}
      </p>
      <ul>
        {projects.map((p) => (
          <li key={p.slug} className={used.includes(p) ? "is-used" : undefined}>
            {used.includes(p) && <Link href={to(`/projects/${p.slug}`)} aria-label={p.name} />}
            <Disk label={p.label} color={p.color} />
          </li>
        ))}
      </ul>
    </div>
  );
}

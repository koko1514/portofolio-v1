"use client";

import Link from "next/link";
import { useState } from "react";
import { projects, toolGroups, usesTool, type Tool } from "@/lib/data";
import Disk from "./Disk";
import ToolLogo from "./ToolLogo";
import "./toolbox.css";

const list = new Intl.ListFormat("en");

const noteOf = (tool: Tool) =>
  tool.note ??
  `Used in ${list.format(projects.filter((p) => usesTool(p, tool)).map((p) => p.label))}.`;

/** Pick a tool, and the disks of the projects made with it come up. */
export default function Toolbox({ first = "Odoo" }: { first?: string }) {
  const [tool, setTool] = useState<Tool>(() =>
    toolGroups.flatMap((g) => g.tools).find((t) => t.name === first)!,
  );
  return (
    <div className="toolbox">
      <div className="toolbox-tools">
        {toolGroups.map((group) => (
          <div key={group.name} role="group" aria-label={group.name}>
            <h3>{group.name}</h3>
            <div>
              {group.tools.map((t) => (
                <button key={t.name} aria-pressed={t === tool} onClick={() => setTool(t)}>
                  <ToolLogo name={t.name} />
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p aria-live="polite">
        <b>{tool.name}</b>
        {noteOf(tool)}
      </p>
      <ul>
        {projects.map((p) => (
          <li key={p.slug} className={usesTool(p, tool) ? "is-used" : undefined}>
            {usesTool(p, tool) && <Link href={`/projects/${p.slug}`} aria-label={p.name} />}
            <Disk label={p.label} color={p.color} />
          </li>
        ))}
      </ul>
    </div>
  );
}

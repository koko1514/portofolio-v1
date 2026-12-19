"use client";

import { useState } from "react";
import { STRIPES } from "@/lib/palette";
import { useTween } from "./use-tween";
import "./cloth.css";

const DAYS = 12.8;
const CUT = 7.1;
const marks = Array.from({ length: 12 }, (_, i) => i + 1);

/** The median lead time as a length of cloth. The 3-day rule cuts it, and the rest falls away. */
export default function Cloth() {
  const [cut, setCut] = useState(false);
  const days = useTween(cut ? CUT : DAYS);
  return (
    <div className="cloth">
      <div className="cloth-top">
        <p aria-live="polite">
          <b aria-hidden="true">{days.toFixed(1)}</b>
          <span className="sr-only">{cut ? CUT : DAYS}</span> days
          <small>{cut ? "Simulated median lead time" : "Actual median lead time"}</small>
        </p>
        <div className="cloth-choice" role="group" aria-label="Scenario">
          <button aria-pressed={!cut} onClick={() => setCut(false)}>
            What happened
          </button>
          <button aria-pressed={cut} onClick={() => setCut(true)}>
            3-day rule
          </button>
        </div>
      </div>
      <div className={cut ? "cloth-strip is-cut" : "cloth-strip"} aria-hidden="true">
        <div className="cloth-keep" style={{ width: `${(CUT / DAYS) * 100}%` }}>
          {STRIPES.map((c) => (
            <i key={c} style={{ background: c }} />
          ))}
        </div>
        <div className="cloth-rest">
          {STRIPES.map((c, i) => (
            <i key={c} style={{ background: c, "--i": i } as React.CSSProperties} />
          ))}
        </div>
        {marks.map((d) => (
          <span
            key={d}
            className={d > CUT - 0.5 ? "late" : undefined}
            style={{ left: `${(d / DAYS) * 100}%` }}
          >
            {d}
          </span>
        ))}
        <u style={{ left: `${(CUT / DAYS) * 100}%` }} />
      </div>
    </div>
  );
}

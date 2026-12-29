"use client";

import Image from "next/image";
import { useState } from "react";
import type { Shot } from "@/lib/data";
import "./screenshots.css";

/** The pictures of a project: pick one to see it large. */
export default function Screenshots({
  shots,
  sizes = "(max-width: 1180px) 100vw, 1120px",
}: {
  shots: Shot[];
  sizes?: string;
}) {
  const [current, setCurrent] = useState(0);
  const shot = shots[current];
  return (
    <div className="shots">
      <Image
        className="shot"
        src={shot.src}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        sizes={sizes}
        priority
      />
      {shots.length > 1 && (
        <div className="shots-pick">
          {shots.map((s, i) => (
            <button
              key={s.src}
              aria-label={s.alt}
              aria-pressed={i === current}
              onClick={() => setCurrent(i)}
            >
              <Image src={s.src} alt="" width={s.width} height={s.height} sizes="260px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

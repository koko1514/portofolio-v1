"use client";

import Image from "next/image";
import { useState } from "react";
import { screenshots } from "@/lib/data";
import "./screenshots.css";

/** Daftar Tonton's four screens: pick one to see it large. */
export default function Screenshots({
  sizes = "(max-width: 1180px) 100vw, 1120px",
}: {
  sizes?: string;
}) {
  const [current, setCurrent] = useState(0);
  const shot = screenshots[current];
  return (
    <div className="shots">
      <Image
        className="shot"
        src={shot.src}
        alt={shot.alt}
        width={1755}
        height={1041}
        sizes={sizes}
        priority
      />
      <div className="shots-pick">
        {screenshots.map((s, i) => (
          <button
            key={s.src}
            aria-label={s.alt}
            aria-pressed={i === current}
            onClick={() => setCurrent(i)}
          >
            <Image src={s.src} alt="" width={1755} height={1041} sizes="260px" />
          </button>
        ))}
      </div>
    </div>
  );
}

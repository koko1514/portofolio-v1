"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { projectIn } from "@/lib/content";
import { projectBySlug } from "@/lib/data";
import { langOf } from "@/lib/lang";
import { clamp } from "@/lib/math";
import { SPEECH } from "@/lib/speech";
import { createHiss, type Hiss } from "./hiss";
import { startSnow, strength } from "./snow";
import "./no-signal.css";

// Where the three largest projects sit on the dial, from 0 to 100, and the picture each one broadcasts.
const CHANNELS = [
  { at: 24, slug: "coachbuilding" },
  { at: 52, slug: "daftar-tonton" },
  { at: 80, slug: "lead-time" },
].map(({ at, slug }) => {
  const project = projectBySlug(slug)!;
  return { at, project, picture: project.cover?.src ?? null };
});
const turn = (v: number) => `${v * 2.7 - 135}deg`;

/** Pointer angle around the middle of the knob, in degrees. */
function angleAt(e: React.PointerEvent) {
  const r = e.currentTarget.getBoundingClientRect();
  return (
    (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI
  );
}

const still = () => () => {};

export default function NoSignal() {
  // one page is made for every wrong address, so only the browser knows the language
  const lang = useSyncExternalStore(
    still,
    () => langOf(location.pathname),
    () => "en" as const,
  );
  const { t, to } = SPEECH[lang];
  const words = t.lost;
  const canvas = useRef<HTMLCanvasElement>(null);
  const dial = useRef(0);
  const hiss = useRef<Hiss | null>(null);
  const grip = useRef<{ angle: number; value: number } | null>(null);
  const [value, setValue] = useState(0);
  const [sound, setSound] = useState(false);
  const channel = CHANNELS.find((c) => strength(value, c.at) > 0.85)?.project;
  const found = channel && projectIn(lang, channel.slug);

  useEffect(() => {
    const stop = startSnow(canvas.current!, CHANNELS, () => dial.current);
    return () => {
      stop();
      hiss.current?.stop();
    };
  }, []);

  function tune(v: number) {
    dial.current = clamp(v, 0, 100);
    setValue(dial.current);
    hiss.current?.level(1 - Math.max(...CHANNELS.map((c) => strength(dial.current, c.at))));
  }

  function toggleSound() {
    if (sound) {
      hiss.current?.stop();
      hiss.current = null;
    } else {
      hiss.current = createHiss();
      tune(dial.current);
    }
    setSound(!sound);
  }

  function release() {
    grip.current = null;
  }

  return (
    <main className="nosignal">
      <canvas ref={canvas} aria-hidden="true" />
      <div className="nosignal-card">
        <div role="status">
          <h1>{found ? found.label : words.title}</h1>
          <p>{found ? found.lede : words.body}</p>
        </div>
        <nav>
          <Link href={to("/")}>{words.back}</Link>
          {found && <Link href={to(`/projects/${found.slug}`)}>{words.open}</Link>}
        </nav>
      </div>
      <div className="nosignal-dial">
        <button onClick={toggleSound}>{sound ? words.soundOff : words.soundOn}</button>
        <label
          className="knob"
          style={{ "--turn": turn(value) } as React.CSSProperties}
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.querySelector("input")!.focus({ preventScroll: true });
            grip.current = { angle: angleAt(e), value: dial.current };
          }}
          onPointerMove={(e) => {
            const g = grip.current;
            if (!g) return;
            const moved = angleAt(e) - g.angle;
            g.angle += moved;
            g.value = clamp(g.value + (((moved + 540) % 360) - 180) / 2.7, 0, 100);
            tune(g.value);
          }}
          onPointerUp={release}
          onPointerCancel={release}
        >
          <span className="sr-only">{words.tune}</span>
          <input
            type="range"
            min={0}
            max={100}
            step={4}
            value={value}
            aria-valuetext={found ? found.label : words.title}
            onChange={(e) => tune(Number(e.target.value))}
          />
          {CHANNELS.map((c, i) => (
            <i key={c.at} aria-hidden="true" style={{ "--at": turn(c.at) } as React.CSSProperties}>
              <b>{i + 1}</b>
            </i>
          ))}
          <u />
        </label>
      </div>
    </main>
  );
}

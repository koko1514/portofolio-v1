"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { clamp } from "@/lib/math";
import { useSpeech } from "@/lib/use-speech";
import { playGhosts } from "./ghosts";
import { nameOf, type Program } from "./registry";

const BAR = 46;
const isPhone = () => innerWidth <= 760;

type Props = {
  program: Program;
  order: number;
  isTop: boolean;
  /** Inside its icon: hidden, but as the visitor left it. */
  away: boolean;
  from: () => DOMRect;
  ghosts: RefObject<HTMLDivElement | null>;
  onRaise: () => void;
  onClose: () => void;
  children: React.ReactNode;
};

/** A window you can drag, raise and close. On a phone it fills the screen. */
export default function Window({
  program,
  order,
  isTop,
  away,
  from,
  ghosts,
  onRaise,
  onClose,
  children,
}: Props) {
  const { t } = useSpeech();
  const name = nameOf(program, t);
  const win = useRef<HTMLElement>(null);
  const spot = useRef({ x: 0, y: 0 });
  const grip = useRef<{ x: number; y: number } | null>(null);

  function place(x: number, y: number) {
    const el = win.current!;
    if (isPhone()) return;
    const maxY = Math.max(BAR + 8, innerHeight - el.offsetHeight - 14);
    spot.current = {
      x: clamp(x, 12, innerWidth - el.offsetWidth - 16),
      y: clamp(y, BAR + 8, maxY),
    };
    el.style.left = `${spot.current.x}px`;
    el.style.top = `${spot.current.y}px`;
  }

  useLayoutEffect(() => {
    const el = win.current!;
    const left = innerWidth > 1000 ? 150 : 0; // keeps clear of the icons
    place(
      left + (innerWidth - left - el.offsetWidth) / 2 + order * 46,
      (innerHeight + BAR - el.offsetHeight) / 2 + order * 44,
    );
    const onResize = () => place(spot.current.x, spot.current.y);
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
    // only when the window opens: afterwards the visitor decides where it is
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    if (away) return;
    const el = win.current!;
    el.style.visibility = "hidden";
    return playGhosts(ghosts.current!, from(), el.getBoundingClientRect(), () => {
      el.style.visibility = "";
      el.querySelector<HTMLElement>(".win-close")!.focus({ preventScroll: true });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [away]);

  const style = { "--c": program.color, "--w": `${program.width}px`, zIndex: 10 + order };

  return (
    <section
      ref={win}
      data-window={program.id}
      className={`win ${isTop ? "is-top" : ""} ${away ? "is-away" : ""}`}
      aria-labelledby={`win-${program.id}`}
      style={style as React.CSSProperties}
      onPointerDownCapture={() => {
        if (!isTop) onRaise();
      }}
    >
      <div
        className="win-bar"
        onPointerDown={(e) => {
          if (isPhone() || (e.target as Element).closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          grip.current = { x: e.clientX - spot.current.x, y: e.clientY - spot.current.y };
        }}
        onPointerMove={(e) => {
          if (grip.current) place(e.clientX - grip.current.x, e.clientY - grip.current.y);
        }}
        onPointerUp={() => {
          grip.current = null;
        }}
        onPointerCancel={() => {
          grip.current = null;
        }}
      >
        <h2 id={`win-${program.id}`}>{name}</h2>
        <i />
        <button className="win-close" aria-label={t.os.close(name)} onClick={onClose}>
          <svg viewBox="0 0 8 8" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
            <path d="M0 0h2v1h1v1h2V1h1V0h2v2H7v1H6v2h1v1h1v2H6V7H5V6H3v1H2v1H0V6h1V5h1V3H1V2H0z" />
          </svg>
        </button>
      </div>
      <div className="win-body" tabIndex={-1}>
        {children}
      </div>
    </section>
  );
}

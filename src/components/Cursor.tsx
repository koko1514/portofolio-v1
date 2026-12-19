"use client";

import { useEffect, useRef } from "react";
import "./cursor.css";

const SIZE = 20;
/** A ring of pixels: the cells between two distances from the middle. */
const ring = (from: number, to: number) => {
  let path = "";
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const d = Math.hypot(x + 0.5 - SIZE / 2, y + 0.5 - SIZE / 2);
      if (d >= from && d < to) path += `M${x} ${y}h1v1h-1z`;
    }
  return path;
};
const OUTER = ring(8.6, 9.8);
const INNER = ring(7.4, 8.6);

/**
 * The dot itself is a normal CSS cursor (see globals.css), so it never lags behind the mouse.
 * This is the ring that opens around it on everything that can be pressed.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current!;
    const abort = new AbortController();
    const { signal } = abort;
    const mouse = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let target: Element | null = null;
    let down = false;
    let scale = 0;
    let frameId = 0;
    let last = 0;

    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const pressable =
        target?.isConnected && /(pointer|grab|grabbing)$/.test(getComputedStyle(target).cursor);
      const goal = !pressable ? 0 : down ? 0.75 : 1;
      if (scale < 0.05) Object.assign(at, mouse);
      const follow = 1 - Math.exp(-dt * 22);
      at.x += (mouse.x - at.x) * follow;
      at.y += (mouse.y - at.y) * follow;
      scale += (goal - scale) * (1 - Math.exp(-dt * 16));
      const rest =
        Math.abs(goal - scale) < 0.01 && Math.hypot(mouse.x - at.x, mouse.y - at.y) < 0.2;
      if (rest) scale = goal;
      el.style.opacity = String(Math.min(1, scale * 1.4));
      el.style.transform = `translate(${at.x}px, ${at.y}px) scale(${0.4 + scale * 0.6})`;
      frameId = rest ? 0 : requestAnimationFrame(frame);
    }
    function wake() {
      if (frameId) return;
      last = performance.now();
      frameId = requestAnimationFrame(frame);
    }
    const leave = () => {
      target = null;
      wake();
    };
    function look(e: PointerEvent) {
      if (e.pointerType !== "mouse") return leave(); // a laptop can have a touch screen too
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      target = e.target instanceof Element ? e.target : null;
      down = e.buttons > 0;
      wake();
    }
    for (const type of ["pointermove", "pointerdown", "pointerup", "pointerover"] as const)
      addEventListener(type, look, { passive: true, signal });
    document.documentElement.addEventListener("pointerleave", leave, { signal });

    return () => {
      abort.abort();
      cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div ref={ref} className="cursor-ring" aria-hidden="true">
      <svg width="40" height="40" viewBox={`0 0 ${SIZE} ${SIZE}`} shapeRendering="crispEdges">
        <path d={OUTER} fill="var(--ink)" />
        <path d={INNER} fill="var(--cream)" />
      </svg>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";

/** A number that glides to its target, and arrives at once when motion is reduced. */
export function useTween(target: number) {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();
    let id = requestAnimationFrame(function step(now) {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      const gap = target - current.current;
      const done = still || Math.abs(gap) < 0.04;
      current.current = done ? target : current.current + gap * (1 - Math.exp(-dt * 5));
      setValue(current.current);
      if (!done) id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [target]);
  return value;
}

"use client";

import { useEffect, useRef } from "react";
import { deck } from "@/lib/deck";
import { drawWallpaper } from "@/lib/pixels";

/** Steps at 12 frames a second, like the machine it belongs to, and follows the music when it plays. */
export default function Wallpaper({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!active) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let drawn = -1;
    const size = () => {
      canvas.width = Math.ceil(innerWidth / 4);
      canvas.height = Math.ceil(innerHeight / 4);
      drawn = -1;
    };
    size();
    addEventListener("resize", size);
    void document.fonts.ready.then(() => (drawn = -1));
    let id = requestAnimationFrame(function loop(now) {
      id = requestAnimationFrame(loop);
      deck.tick(now);
      if (drawn >= 0 && (now - drawn < 80 || (still && !deck.playing))) return;
      drawn = now;
      drawWallpaper(
        ctx,
        canvas.width,
        canvas.height,
        still ? 0 : now / 1000,
        innerWidth < innerHeight ? 0.6 : 0.42,
        { levels: deck.playing ? deck.levels : null },
      );
    });
    return () => {
      cancelAnimationFrame(id);
      removeEventListener("resize", size);
    };
  }, [active]);
  return <canvas ref={ref} className="os-wallpaper" aria-hidden="true" />;
}

"use client";

import { useEffect, useRef } from "react";
import { deck } from "@/lib/deck";
import { drawWallpaper, wallpaperSize } from "@/lib/pixels";

/** Steps at 12 frames a second, like the machine it belongs to, and follows the music when it plays. */
export default function Wallpaper({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!active) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let drawn = -1;
    let logoY = 0;
    const size = () => {
      const paper = wallpaperSize({ width: innerWidth, height: innerHeight });
      canvas.width = paper.w;
      canvas.height = paper.h;
      logoY = paper.logoY;
      drawn = -1;
    };
    size();
    addEventListener("resize", size);
    void document.fonts.ready.then(() => (drawn = -1));
    let id = requestAnimationFrame(function loop(now) {
      id = requestAnimationFrame(loop);
      deck.tick(now);
      if (drawn >= 0 && (now - drawn < 80 || (still && !deck.sounding))) return;
      drawn = now;
      drawWallpaper(ctx, canvas.width, canvas.height, still ? 0 : now / 1000, logoY, {
        levels: deck.sounding ? deck.levels : null,
      });
    });
    return () => {
      cancelAnimationFrame(id);
      removeEventListener("resize", size);
    };
  }, [active]);
  return <canvas ref={ref} className="os-wallpaper" aria-hidden="true" />;
}

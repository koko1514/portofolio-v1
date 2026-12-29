import { deck } from "@/lib/deck";
import { PIXEL } from "@/lib/fonts";
import { lerp, seg, smooth } from "@/lib/math";
import { PALETTE, type Ink } from "@/lib/palette";
import { drawWallpaper, makeCanvas, wallpaperSize } from "@/lib/pixels";
import type { Speech } from "@/lib/speech";
import { seenGlass } from "./room";
import { OUT, type View } from "./timeline";

export const WIDTH = 400;
export const HEIGHT = 300;

/** What the computer on the desk shows while nobody is inside it. */
export function createScreen() {
  const { canvas, ctx } = makeCanvas(WIDTH, HEIGHT);
  const say = (text: string, y: number, colour: Ink = "cream") => {
    ctx.font = `24px ${PIXEL}`;
    ctx.textAlign = "center";
    ctx.fillStyle = PALETTE[colour];
    ctx.fillText(text, WIDTH / 2, y);
  };
  const prompt = (first: string, second: string, t: number) => {
    say(first, 164);
    if (t % 1.1 < 0.75) say(second, 192, "orange");
  };

  function loading(u: number, words: string) {
    const colours = Object.values(PALETTE);
    for (let y = 0; y < HEIGHT; y += 10) {
      ctx.fillStyle = colours[((y * 7 + Math.floor(u * 60) * 13) >> 1) % 8];
      ctx.fillRect(0, y, WIDTH, 10);
    }
    ctx.fillStyle = PALETTE.blue;
    ctx.fillRect(34, 74, WIDTH - 68, HEIGHT - 148);
    ctx.font = `32px ${PIXEL}`;
    ctx.textAlign = "left";
    ctx.fillStyle = PALETTE.cream;
    const size = Math.min(32, (32 * 284) / ctx.measureText(words).width);
    ctx.font = `${size}px ${PIXEL}`;
    ctx.fillText(words, 58, 134);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(58, 164, 284, 18);
    ctx.fillStyle = "#f2a541";
    ctx.fillRect(58, 164, (284 * Math.floor(seg(u, 2.08, 2.5) * 12)) / 12, 18);
  }

  return {
    canvas,
    /** `flat` goes from 1 to 0 while the loading stripes turn into the hills of the wallpaper. */
    draw(u: number, t: number, flat: number, speech: Speech) {
      const words = speech.t.story.screen;
      if (u >= 2.05 && u <= OUT) return loading(u, words.loading);
      drawWallpaper(ctx, WIDTH, HEIGHT, t, 0.36, {
        flat,
        levels: deck.sounding ? deck.levels : null,
      });
      if (flat) return;
      prompt(speech.person.role, u < 1.2 ? words.start : words.insert, t);
    },
  };
}

/**
 * What it shows after the story. While the camera falls in, the wallpaper moves to exactly where AikoOS
 * will draw it, with pixels of the same size, so the real desktop can take over without a visible change.
 */
export function createLastScreen() {
  const { canvas, ctx } = makeCanvas(4, 4);
  const fit = { x: 1, y: 1 };
  let paper = wallpaperSize({ width: 4, height: 4 });
  let side = 0;
  let above = 0;

  return {
    canvas,
    /** The share of the canvas that covers the glass: it cannot end in the middle of a pixel. */
    fit,
    resize(view: View) {
      const seen = seenGlass(view.width / view.height);
      paper = wallpaperSize(view);
      side = Math.ceil((paper.w * (1 / seen.across - 1)) / 2);
      above = Math.ceil((paper.h * (1 / seen.down - 1)) / 2);
      canvas.width = paper.w + side * 2;
      canvas.height = paper.h + above * 2;
      fit.x = paper.w / seen.across / canvas.width;
      fit.y = paper.h / seen.down / canvas.height;
    },
    /** `fall` goes from 0 to 1 while the camera falls in. `told`: the visitor has seen the story. */
    draw(fall: number, t: number, told: boolean, speech: Speech) {
      const say = speech.t.story.screen;
      const { width, height } = canvas;
      const k = smooth(seg(fall, 0, 0.86));
      const x = Math.round(side * k);
      const y = Math.round(above * k);
      drawWallpaper(ctx, width, height, t, lerp(0.36, paper.logoY, k), {
        levels: deck.sounding ? deck.levels : null,
        box: { x, y, w: width - x * 2, h: height - y * 2 },
      });
      const words = 1 - seg(fall, 0, 0.25);
      if (!words) return;
      ctx.globalAlpha = words;
      ctx.font = `${Math.round(height * 0.08)}px ${PIXEL}`;
      ctx.textAlign = "center";
      ctx.fillStyle = PALETTE.cream;
      ctx.fillText(told ? say.look : speech.person.role, width / 2, height * 0.55);
      ctx.fillStyle = PALETTE.orange;
      const next = told ? say.open : say.start;
      if (t % 1.1 < 0.75) ctx.fillText(next, width / 2, height * 0.64);
      ctx.globalAlpha = 1;
    },
  };
}

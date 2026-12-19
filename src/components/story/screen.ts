import { deck } from "@/lib/deck";
import { PIXEL } from "@/lib/fonts";
import { seg } from "@/lib/math";
import { PALETTE, type Ink } from "@/lib/palette";
import { drawWallpaper, makeCanvas } from "@/lib/pixels";
import { DIVE, OUT } from "./timeline";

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

  function loading(u: number) {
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
    ctx.fillText("Loading Lead time", 58, 134);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(58, 164, 284, 18);
    ctx.fillStyle = "#f2a541";
    ctx.fillRect(58, 164, (284 * Math.floor(seg(u, 2.08, 2.5) * 12)) / 12, 18);
  }

  return {
    canvas,
    /** `flat` goes from 1 to 0 while the loading stripes turn into the hills of the wallpaper. */
    draw(u: number, t: number, flat: number) {
      if (u >= 2.05 && u <= OUT) return loading(u);
      const back = u > OUT;
      const diving = u >= DIVE + 0.3;
      drawWallpaper(ctx, WIDTH, HEIGHT, t, diving ? 0.4 : 0.36, {
        flat,
        levels: deck.playing ? deck.levels : null,
      });
      if (flat || diving) return;
      if (back) prompt("That was one disk.", "Scroll to explore the rest", t);
      else prompt("Odoo Developer, Bandung", u < 1.2 ? "Scroll to start" : "Insert a disk", t);
    },
  };
}

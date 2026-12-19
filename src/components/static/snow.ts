import { clamp } from "@/lib/math";
import { makeCanvas, rgb } from "@/lib/pixels";
import { STRIPES } from "@/lib/palette";

export type Channel = { at: number; picture: string | null };

const REACH = 13;
/** How clearly a channel comes in, from 0 (only snow) to 1 (a clean picture). */
export const strength = (dial: number, at: number) =>
  clamp((1 - Math.abs(dial - at) / REACH) * 1.35);

/** A channel without a photo broadcasts the cloth from the lead time story. */
function drawCloth(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const top = (x: number) => h * 0.28 + Math.sin(x / 34) * h * 0.05;
  ctx.fillStyle = "#2c3bb0";
  ctx.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x++)
    STRIPES.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, top(x) + i * h * 0.12, 1, h * 0.12 + 1);
    });
  ctx.fillStyle = "#1b1440";
  for (let x = w * 0.08; x < w; x += w * 0.078) ctx.fillRect(x, top(x), 1, h * 0.48);
}

/** Draws TV snow with a channel showing through it, 12 times a second. Returns a function that stops it. */
export function startSnow(view: HTMLCanvasElement, channels: Channel[], dial: () => number) {
  const ctx = view.getContext("2d")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dark = rgb("#2a2560");
  const light = rgb("#8f8cc4");
  const born = performance.now();
  const pictures: (Uint8ClampedArray | null)[] = channels.map(() => null);
  let w = 0;
  let h = 0;
  let stale = true;

  const images = channels.map((c) => {
    if (!c.picture) return null;
    const img = new Image();
    img.onload = size;
    img.src = c.picture;
    return img;
  });

  function size() {
    const k = Math.max(3, Math.round(innerWidth / 420));
    w = view.width = Math.ceil(innerWidth / k);
    h = view.height = Math.ceil(innerHeight / k);
    channels.forEach((_, i) => {
      const { ctx: source } = makeCanvas(w, h);
      const img = images[i];
      if (!img) drawCloth(source, w, h);
      else if (img.complete && img.naturalWidth) {
        const fit = Math.max(w / img.width, h / img.height);
        source.drawImage(img, (w - img.width * fit) / 2, 0, img.width * fit, img.height * fit);
      } else return;
      pictures[i] = source.getImageData(0, 0, w, h).data;
    });
    stale = true;
  }

  function draw(now: number) {
    const frame = ctx.createImageData(w, h);
    const d = frame.data;
    const signals = channels.map((c) => strength(dial(), c.at));
    const best = signals.indexOf(Math.max(...signals));
    const picture = pictures[best];
    const signal = picture ? signals[best] : 0;
    // the picture jumps once while the set warms up, and a slow bar keeps rolling down
    const settle = still ? 0 : Math.max(0, 1 - (now - born) / 700);
    const bar = still ? -99 : ((now / 34) | 0) % (h + 60);
    const jump = Math.round((((1 - signal) * 0.25 + settle) * h * (Math.random() - 0.5)) / 2);
    for (let y = 0; y < h; y++) {
      const lift = Math.abs(y - bar) < 22 ? 16 : 0;
      const tear = Math.round(
        ((1 - signal) * 10 + settle * 40) * Math.sin(y / 9 + now / 90) * Math.random(),
      );
      const from = (y + jump + h) % h;
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 4;
        if (picture && Math.random() < signal) {
          const p = (from * w + ((x + tear + w) % w)) * 4;
          d[o] = picture[p];
          d[o + 1] = picture[p + 1];
          d[o + 2] = picture[p + 2];
        } else {
          // low contrast on purpose: lively, but never a hard flash
          const v = Math.random() ** 2;
          for (let c = 0; c < 3; c++) d[o + c] = dark[c] + (light[c] - dark[c]) * v + lift;
        }
        d[o + 3] = 255;
      }
    }
    ctx.putImageData(frame, 0, 0);
  }

  size();
  addEventListener("resize", size);
  let shown = 0;
  let last = -1;
  let id = requestAnimationFrame(function loop(now) {
    id = requestAnimationFrame(loop);
    if (now - shown < 80 || (still && !stale && last === dial())) return;
    shown = now;
    last = dial();
    stale = false;
    draw(now);
  });
  return () => {
    cancelAnimationFrame(id);
    removeEventListener("resize", size);
  };
}

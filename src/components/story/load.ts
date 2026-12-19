import { DISPLAY, PIXEL } from "@/lib/fonts";

/** What the stripes say while the 3D engine, fonts, posters and portrait arrive, in that order. */
export const LANES = [
  "Sergius Aiko Wicaksono",
  "Odoo Developer",
  "Information Systems",
  "Based in Bandung",
];
const SPEED = [0.8, 1, 0.68, 0.58]; // lanes per second at most, so a cached page still shows the stripes run

const PICK_UP = 0.6; // seconds the stripes take to reach full speed
const HOLD = 350; // ms that 100% stays readable

/**
 * Four stripes, four real downloads. Each stripe is as long as the part of its file that has arrived,
 * and the number is the average of the four. They start once the loading screen has faded in.
 */
export function createProgress(loader: HTMLElement, signal: AbortSignal) {
  const lanes = [...loader.querySelectorAll<HTMLElement>(":scope > div")];
  const total = loader.querySelector("b")!;
  let visible = false;
  const entered = Promise.allSettled(
    loader.getAnimations({ subtree: true }).map((a) => a.finished),
  ).then(() => void (visible = true));
  let running = 0;
  const real = [0, 0, 0, 0];
  const shown = [0, 0, 0, 0];
  let last = performance.now();
  const full = new Promise<void>((resolve) => {
    requestAnimationFrame(function tick(now) {
      if (signal.aborted) return;
      const dt = clampTime(now - last);
      last = now;
      if (visible) running += dt;
      const pace = Math.min(1, running / PICK_UP);
      lanes.forEach((lane, i) => {
        shown[i] = Math.min(1, real[i], shown[i] + dt * SPEED[i] * pace);
        lane.style.setProperty("--p", `${shown[i] * 100}%`);
      });
      const sum = shown.reduce((a, b) => a + b, 0);
      total.textContent = String(Math.floor((sum / shown.length) * 100));
      if (shown.every((v) => v >= 1)) setTimeout(resolve, HOLD);
      else requestAnimationFrame(tick);
    });
  });
  return {
    entered,
    full,
    set: (lane: number, part: number) => void (real[lane] = Math.max(real[lane], part)),
  };
}
const clampTime = (ms: number) => Math.min(0.1, Math.max(0, ms / 1000));

export async function loadImage(
  url: string,
  signal: AbortSignal,
  progress: (part: number) => void,
) {
  const response = await fetch(url, { signal });
  if (!response.ok || !response.body) throw new Error(`Could not load ${url}`);
  const size = Number(response.headers.get("content-length")) || 60000;
  const reader = response.body.getReader();
  const parts: BlobPart[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    received += value.length;
    progress(Math.min(0.98, received / size));
  }
  const image = new Image();
  const local = URL.createObjectURL(new Blob(parts, { type: "image/webp" }));
  image.src = local;
  await image.decode();
  URL.revokeObjectURL(local);
  progress(1);
  return image;
}

export async function loadFonts(progress: (part: number) => void) {
  await Promise.all([
    document.fonts.load(`100px ${DISPLAY}`, "Sergius Aiko").then(() => progress(0.5)),
    document.fonts.load(`40px ${PIXEL}`, "Aiko"),
  ]);
  progress(1);
}

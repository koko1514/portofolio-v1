import { DISPLAY, PIXEL } from "@/lib/fonts";

export const LANES = ["3D room", "Lettering", "Posters", "Portrait"];
const SPEED = [1, 1.35, 0.85, 0.7]; // lanes per second at most, so a cached page still shows the stripes run

/** Four stripes, four real downloads. Each stripe is as long as the part of its file that has arrived. */
export function createProgress(lanes: HTMLElement[], signal: AbortSignal) {
  const real = [0, 0, 0, 0];
  const shown = [0, 0, 0, 0];
  let last = performance.now();
  const full = new Promise<void>((resolve) => {
    requestAnimationFrame(function tick(now) {
      if (signal.aborted) return;
      const dt = clampTime(now - last);
      last = now;
      lanes.forEach((lane, i) => {
        shown[i] = Math.min(1, real[i], shown[i] + dt * SPEED[i]);
        lane.style.setProperty("--p", `${shown[i] * 100}%`);
      });
      if (shown.every((v) => v >= 1)) resolve();
      else requestAnimationFrame(tick);
    });
  });
  return {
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

import { PIXEL } from "./fonts";
import { type Ink, PALETTE, STRIPES } from "./palette";

/** 4 by 4 ordered dithering matrix. */
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext("2d", { willReadFrequently: width < 600 })! };
}

/** My photo, cropped to the face: x, y, width, height. */
export const portraitCrop = (i: HTMLImageElement): [number, number, number, number] => [
  i.width * 0.24,
  i.height * 0.02,
  i.width * 0.7,
  i.width * 0.7 * 1.18,
];

/** Redraws part of an image with only the given colours. */
export function dither(
  img: CanvasImageSource,
  crop: [number, number, number, number],
  width: number,
  height: number,
  colours: Ink[],
  brightness = 1,
) {
  const { canvas, ctx } = makeCanvas(width, height);
  ctx.filter = `contrast(1.15) brightness(${brightness})`;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, ...crop, 0, 0, width, height);
  const image = ctx.getImageData(0, 0, width, height);
  const d = image.data;
  const palette = colours.map((c) => rgb(PALETTE[c]));
  for (let i = 0; i < width * height; i++) {
    const o = i * 4;
    const bias = (BAYER[((i % width) % 4) + (((i / width) | 0) % 4) * 4] / 16 - 0.47) * 62;
    let best = palette[0];
    let distance = Infinity;
    for (const p of palette) {
      const q =
        (d[o] + bias - p[0]) ** 2 * 0.9 +
        (d[o + 1] + bias - p[1]) ** 2 * 1.4 +
        (d[o + 2] + bias - p[2]) ** 2 * 0.6;
      if (q < distance) {
        distance = q;
        best = p;
      }
    }
    [d[o], d[o + 1], d[o + 2]] = best;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/** Part of a canvas, in its pixels. */
export type Box = { x: number; y: number; w: number; h: number };

const skies = new Map<string, { canvas: HTMLCanvasElement; paint: (box: Box) => void }>();
/** The dithered sky. It goes from dark to light inside the box, and on past its edges. */
function sky(w: number, h: number, box: Box) {
  const id = `${w}x${h}`;
  let made = skies.get(id);
  if (!made) {
    const { canvas, ctx } = makeCanvas(w, h);
    const image = ctx.createImageData(w, h);
    const pixels = new Uint32Array(image.data.buffer);
    const [dark, light] = [PALETTE.blue, "#4a70d6"].map((hex) => {
      const [r, g, b] = rgb(hex);
      return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    });
    let painted = "";
    const paint = ({ x: left, y: top, h: height }: Box) => {
      const key = `${left} ${top} ${height}`;
      if (key === painted) return;
      painted = key;
      for (let y = 0, i = 0; y < h; y++) {
        const shade = ((y - top) / height) * 1.25 - 0.22;
        const row = ((y - top) & 3) * 4;
        for (let x = 0; x < w; x++, i++)
          pixels[i] = shade > (BAYER[((x - left) & 3) + row] + 0.5) / 16 ? light : dark;
      }
      ctx.putImageData(image, 0, 0);
    };
    if (skies.size > 6) skies.clear();
    skies.set(id, (made = { canvas, paint }));
  }
  made.paint(box);
  return made.canvas;
}

const LOGO: Ink[] = ["cream", "orange", "red", "pink", "teal", "cream", "orange"];
let logo: ReturnType<typeof makeCanvas> | null = null;

/** The size of the wallpaper of AikoOS, in its own large pixels, and the height of its logo. */
export const wallpaperSize = (view: { width: number; height: number }) => ({
  w: Math.ceil(view.width / 4),
  h: Math.ceil(view.height / 4),
  logoY: view.width < view.height ? 0.6 : 0.42,
});

/**
 * The AikoOS wallpaper, drawn on the glass of the computer and behind the desktop.
 * The picture is composed inside `box`, and goes on around it: that is how the glass can show more than the window.
 * `flat` (1 to 0) turns the four loading stripes into hills. `levels` makes the hills follow the music.
 */
export function drawWallpaper(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  logoY: number,
  {
    flat = 0,
    levels,
    box = { x: 0, y: 0, w: width, h: height },
  }: { flat?: number; levels?: Uint8Array | null; box?: Box } = {},
) {
  const { w, h } = box;
  const mix = (a: number, b: number) => a + (b - a) * flat;
  ctx.drawImage(sky(width, height, box), 0, 0);
  if (flat) {
    ctx.globalAlpha = flat;
    ctx.fillStyle = PALETTE.blue;
    ctx.fillRect(0, 0, width, height);
  }

  logo ??= makeCanvas(width, height);
  if (logo.canvas.width !== width || logo.canvas.height !== height) {
    logo.canvas.width = width;
    logo.canvas.height = height;
  }
  const o = logo.ctx;
  const size = Math.min(w * 0.47, h * 0.66);
  o.globalCompositeOperation = "source-over";
  o.clearRect(0, 0, width, height);
  o.font = `${size}px ${PIXEL}`;
  o.textAlign = "center";
  o.fillStyle = "#fff";
  o.fillText("AIKO", box.x + w / 2, box.y + h * logoY + size * 0.2);
  o.globalCompositeOperation = "source-atop";
  const band = Math.max(2, Math.round(size / 15));
  const top = box.y + Math.round(h * logoY - size * 0.6);
  for (let y = 0; y < size; y += 2) {
    o.fillStyle = PALETTE[LOGO[Math.floor(y / band + t * 2) % LOGO.length]];
    o.fillRect(0, top + y, width, 2);
  }
  ctx.globalAlpha = 1 - flat;
  ctx.drawImage(logo.canvas, 0, 0);
  ctx.globalAlpha = 1;

  const step = Math.max(2, Math.round(w / 96));
  const thick = flat ? mix(Math.round(h * 0.042), 22) : Math.round(h * 0.042);
  for (let x = box.x - Math.ceil(box.x / step) * step; x < width; x += step) {
    const i = (x - box.x) / w;
    const level = levels ? levels[3 + ((Math.min(0.5, Math.abs(i - 0.5)) * 130) | 0)] / 255 : 0;
    const hill =
      0.25 +
      0.085 * Math.sin(i * 4.4 + 0.7) +
      0.03 * Math.sin(i * 9 - t * 0.5) +
      level * level * 0.3;
    let y = box.y + Math.round(((1 - hill) * h) / 2) * 2;
    if (flat) y = mix(y, h / 2 - 44);
    for (const colour of STRIPES) {
      ctx.fillStyle = colour;
      ctx.fillRect(x, y, step, thick + (flat ? 1 : 0));
      y += thick;
    }
    if (flat) y = mix(y, height);
    ctx.fillStyle = "#1f2578";
    ctx.fillRect(x, y, step, height - y);
  }
}

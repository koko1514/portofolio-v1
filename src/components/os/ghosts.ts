import { lerp } from "@/lib/math";

const COUNT = 6;
const STEP = 32;

/** The old desktop trick: outlines that hop from an icon to its window. Returns a function that cancels it. */
export function playGhosts(layer: HTMLElement, from: DOMRect, to: DOMRect, done?: () => void) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    done?.();
    return () => {};
  }
  const timers: ReturnType<typeof setTimeout>[] = [];
  const outlines: HTMLElement[] = [];
  for (let i = 0; i < COUNT; i++) {
    timers.push(
      setTimeout(() => {
        const el = document.createElement("div");
        const f = i / (COUNT - 1);
        el.className = "ghost";
        for (const side of ["left", "top", "width", "height"] as const)
          el.style[side] = `${lerp(from[side], to[side], f)}px`;
        outlines.push(el);
        layer.append(el);
        timers.push(setTimeout(() => el.remove(), 110));
      }, i * STEP),
    );
  }
  if (done) timers.push(setTimeout(done, COUNT * STEP));
  return () => {
    timers.forEach(clearTimeout);
    outlines.forEach((el) => el.remove());
  };
}

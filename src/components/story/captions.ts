import { decimal } from "@/lib/lang";
import { clamp, seg, smooth } from "@/lib/math";
import type { Speech } from "@/lib/speech";
import { watched } from "./scenes/posters";
import { DROP } from "./timeline";

/** Words rise out of their own line as you scroll, and leave the same way. Made again for every language. */
export function createCaptions(root: HTMLElement) {
  const captions = [...root.querySelectorAll<HTMLElement>(".caption")].map((el) => ({
    el,
    from: Number(el.dataset.from),
    to: Number(el.dataset.to),
    words: [...el.querySelectorAll<HTMLElement>("h2 i")],
    rest: [...el.querySelectorAll<HTMLElement>("p, a, button")],
  }));
  return (w: number) => {
    for (const { el, from, to, words, rest } of captions) {
      const on = w > from && w < to;
      el.style.visibility = on ? "visible" : "hidden";
      if (!on) continue;
      const enter = seg(w, from, from + 0.42);
      const leave = seg(w, to - 0.28, to);
      words.forEach((word, i) => {
        const k = smooth(clamp(enter * 1.9 - (i / words.length) * 0.9));
        const l = smooth(clamp(leave * 1.6 - (i / words.length) * 0.6));
        word.style.transform = `translateY(${(1 - k) * 115 - l * 115}%) rotate(${(1 - k) * 9}deg)`;
      });
      const shown = smooth(seg(w, from + 0.3, from + 0.5)) * (1 - leave);
      for (const item of rest) item.style.opacity = String(shown);
    }
  };
}

type Reading = {
  value: string;
  unit: string;
  opacity: number;
  kind: "days" | "simulated" | "time" | "tempo";
};

function readMeter(w: number, days: number, { t, lang }: Speech): Reading | null {
  const words = t.story.meter;
  if (w > 0.8 && w < 6.05) {
    const unit =
      w <= 3
        ? words.days
        : w <= 4.45
          ? words.median
          : days > 7.1001
            ? words.simulating
            : words.simulated;
    const opacity = seg(w, 0.8, 1) * (1 - seg(w, 5.85, 6.05));
    return { value: decimal(days, lang), unit, opacity, kind: w > 4.45 ? "simulated" : "days" };
  }
  if (w > 9.1 && w < 10.3) {
    const seconds = Math.round(watched(w) * 2530);
    const pad = (n: number) => String(n).padStart(2, "0");
    return {
      value: `${pad((seconds / 60) | 0)}:${pad(seconds % 60)}`,
      unit: seconds < 2530 ? words.watching : words.stopped,
      opacity: seg(w, 9.1, 9.2) * (1 - seg(w, 10.15, 10.3)),
      kind: "time",
    };
  }
  if (w > 11.1 && w < DROP + 0.7)
    return {
      value: "124",
      unit: words.tempo,
      opacity: seg(w, 11.1, 11.25) * (1 - seg(w, 12.9, 13.05)),
      kind: "tempo",
    };
  return null;
}

/** The big pixel number in the corner. */
export function createMeter(el: HTMLElement) {
  const [value, unit] = el.children;
  let shown = "";
  return (w: number, days: number, speech: Speech) => {
    const reading = readMeter(w, days, speech);
    el.style.visibility = reading ? "visible" : "hidden";
    if (!reading) return;
    el.style.opacity = String(reading.opacity);
    const key = reading.value + reading.unit;
    if (key === shown) return;
    shown = key;
    value.textContent = reading.value;
    unit.textContent = reading.unit;
    el.dataset.kind = reading.kind;
  };
}

import "./passage.css";

// The way between the shelf and a project: a sheet in the colour of the disk covers the change of page.

/** The part of the smallest side of the window that a disk fills when it is held in front of the camera. */
export const HELD = 0.62;

let sheet: HTMLElement | null = null;
let rescue = 0;

function lay(color: string) {
  clear();
  sheet = document.createElement("div");
  sheet.className = "passage";
  sheet.setAttribute("aria-hidden", "true");
  sheet.style.background = color;
  document.body.append(sheet);
  return sheet;
}

function clear() {
  clearTimeout(rescue);
  sheet?.remove();
  sheet = null;
}

/** From exactly over the held disk to past the edges of the window. */
function growth(): Keyframe[] {
  const side = HELD * Math.min(innerWidth, innerHeight);
  const [x, y] = [side / innerWidth, side / innerHeight];
  return [
    { transform: `scale(${x}, ${y})`, opacity: 0 },
    { transform: `scale(${x * 1.12}, ${y * 1.12})`, opacity: 1, offset: 0.3 },
    { transform: "scale(1.02)", opacity: 1 },
  ];
}

/** The disk grows until its colour fills the window. */
export async function cover(color: string) {
  const el = lay(color);
  await el.animate(growth(), { duration: 420, easing: "ease-in", fill: "forwards" }).finished;
  rescue = window.setTimeout(clear, 8000); // never leave a visitor behind the sheet
}

/** The sheet rolls up and shows the page behind it. */
export function reveal() {
  const el = sheet;
  if (!el) return;
  const roll = [{ clipPath: "inset(0)" }, { clipPath: "inset(0 0 100%)" }];
  void el
    .animate(roll, { duration: 520, easing: "cubic-bezier(.7, 0, .2, 1)", fill: "forwards" })
    .finished.then(() => el === sheet && clear());
}

/** The other way around: the colour shrinks back into the disk. */
export function shrink(color: string) {
  const el = lay(color);
  void el
    .animate(growth(), { duration: 420, easing: "ease-in", direction: "reverse", fill: "both" })
    .finished.then(() => el === sheet && clear());
}

export const uncover = clear;

// The whole story is one long scroll. `u` counts screens scrolled, `w` counts screens inside the computer:
// it is 0 when the cloth starts to roll, and below 0 in the truck scene before that.

/** The camera has passed through the glass into the computer. */
export const IN = 3.4;
/** Length of the truck scene. */
export const TRUCK = 6;
/** Where `w` is 0. */
export const CLOTH = IN + TRUCK;
/** Length of the toolbox scene. The shelf comes after it. */
export const TOOLS = 2.8;
/** The camera is back out at the desk. */
export const OUT = CLOTH + 18.9 + TOOLS;
/** It starts to fall into the screen for the second time. */
export const DIVE = OUT + 2.4;
/** AikoOS fills the window. */
export const END = DIVE + 1.7;
/** Length of the page, in screens. */
export const TRACK = END + 1.25;
/** The moment in the music scene when the beat drops, in `w`. */
export const DROP = 12.35;

/** A short peak of 1 around `x`. */
export const bump = (w: number, x: number, width = 0.05) => Math.exp(-(((w - x) / width) ** 2));

/** The size of the window, shared by everything that draws. */
export type View = { width: number; height: number };
export const isTall = (v: View) => v.width / v.height < 1.2;
export const isSmall = (v: View) => v.width < 760 || v.width / v.height < 0.8;

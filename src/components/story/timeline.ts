// The whole story is one long scroll. `u` counts screens scrolled, `w` counts screens inside the computer.

/** The camera has passed through the glass into the computer. */
export const IN = 3.4;
/** The camera is back out at the desk. */
export const OUT = 18.9;
/** It starts to fall into the screen for the second time. */
export const DIVE = 21.3;
/** Aiko OS fills the window. */
export const END = 23;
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

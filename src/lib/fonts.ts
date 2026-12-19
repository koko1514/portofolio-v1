import { Jersey_10, Rubik, Shrikhand } from "next/font/google";

export const display = Shrikhand({ weight: "400", subsets: ["latin"], variable: "--font-display" });
export const pixel = Jersey_10({ weight: "400", subsets: ["latin"], variable: "--font-pixel" });
export const body = Rubik({ subsets: ["latin"], variable: "--font-body" });

/** Family names for text drawn on a canvas. */
export const DISPLAY = display.style.fontFamily;
export const PIXEL = pixel.style.fontFamily;

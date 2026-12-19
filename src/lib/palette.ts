export const PALETTE = {
  ink: "#1b1440",
  blue: "#2c3bb0",
  teal: "#3aa79a",
  cream: "#f7e8c6",
  orange: "#f5a83c",
  red: "#dc4638",
  pink: "#f09aa6",
  brown: "#7c3b2e",
} as const;
export type Ink = keyof typeof PALETTE;

/** The four stripes that run through the whole site: wall, cloth, wallpaper and loader. */
export const STRIPES = ["#f2a541", "#e8613c", "#c9373e", "#f5e6c8"];

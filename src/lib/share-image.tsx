import { ImageResponse } from "next/og";
import { STRIPES } from "./palette";

export const shareSize = { width: 1200, height: 630 };

async function font(family: string, text: string) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`,
  ).then((r) => r.text());
  const url = css.match(/src: url\((.+?)\) format/)?.[1];
  if (!url) throw new Error(`Could not find the font ${family}`);
  return fetch(url).then((r) => r.arrayBuffer());
}

/** The picture LinkedIn and others show next to a shared link. Made once, at build time. */
export async function shareImage(
  title: string,
  line: string,
  background = "#1d5a63",
  ink = "#f5e6c8",
) {
  const [display, pixel] = await Promise.all([font("Shrikhand", title), font("Jersey+10", line)]);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background,
        color: ink,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", padding: "64px 72px 0" }}>
        <div style={{ fontFamily: "Shrikhand", fontSize: 108, lineHeight: 1.04 }}>{title}</div>
        <div style={{ fontFamily: "Jersey", fontSize: 50, marginTop: 24 }}>{line}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {STRIPES.map((c) => (
          <div key={c} style={{ height: 34, background: c }} />
        ))}
      </div>
    </div>,
    {
      ...shareSize,
      fonts: [
        { name: "Shrikhand", data: display },
        { name: "Jersey", data: pixel },
      ],
    },
  );
}

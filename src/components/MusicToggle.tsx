"use client";

import { useSyncExternalStore } from "react";
import { deck } from "@/lib/deck";

const SPEAKER = "M0 2h2V1h1V0h1v7H3V6H2V5H0z";
const WAVES = "M5 2h1v3H5z M7 1h1v5H7z";
const CROSS = "M5 2h1v1H5z M7 2h1v1H7z M6 3h1v1H6z M5 4h1v1H5z M7 4h1v1H7z";

/** The music switch of the two top bars. On a phone only the speaker shows. */
export default function MusicToggle() {
  const status = useSyncExternalStore(deck.subscribe, deck.status, () => "off");
  const label =
    status === "loading" ? "Warming up" : status === "on" ? "Pause music" : "Play music";
  return (
    <button className="music-toggle" aria-label={label} onClick={deck.toggle}>
      <svg
        width="16"
        height="14"
        viewBox="0 0 8 7"
        fill="currentColor"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <path d={`${SPEAKER} ${status === "on" ? WAVES : CROSS}`} />
      </svg>
      <span>{label}</span>
    </button>
  );
}

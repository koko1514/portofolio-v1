"use client";

import { useSyncExternalStore } from "react";
import { deck } from "@/lib/deck";

/** Starts and pauses the music. Without an `off` text it is only there while something plays. */
export default function SoundButton({ off, on }: { off?: string; on: string }) {
  const status = useSyncExternalStore(deck.subscribe, deck.status, () => "off");
  if (!off && status !== "on") return null;
  return (
    <button onClick={deck.toggle}>
      {status === "loading" ? "Warming up" : status === "on" ? on : off}
    </button>
  );
}

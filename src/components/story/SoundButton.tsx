"use client";

import { useSyncExternalStore } from "react";
import { deck } from "@/lib/deck";

export default function SoundButton({ off, on }: { off: string; on: string }) {
  const status = useSyncExternalStore(deck.subscribe, deck.status, () => "off");
  return (
    <button onClick={deck.toggle}>
      {status === "loading" ? "Warming up" : status === "on" ? on : off}
    </button>
  );
}

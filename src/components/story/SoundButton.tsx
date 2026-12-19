"use client";

import { useSyncExternalStore } from "react";
import { deck } from "@/lib/deck";
import Icon from "../Icon";

export default function SoundButton({ off, on }: { off: string; on: string }) {
  const status = useSyncExternalStore(deck.subscribe, deck.status, () => "off");
  return (
    <button onClick={deck.toggle}>
      <Icon name={status === "off" ? "sound" : "mute"} pixel={3} />
      {status === "loading" ? "Warming up" : status === "on" ? on : off}
    </button>
  );
}

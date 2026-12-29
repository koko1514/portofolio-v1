"use client";

import { useSyncExternalStore } from "react";
import { deck } from "@/lib/deck";
import { useSpeech } from "@/lib/use-speech";
import Icon from "../Icon";

export default function SoundButton({ off, on }: { off: string; on: string }) {
  const { t } = useSpeech();
  const status = useSyncExternalStore(deck.subscribe, deck.status, () => "off");
  return (
    <button onClick={deck.toggle}>
      <Icon name={status === "off" ? "sound" : "mute"} pixel={3} />
      {status === "loading" ? t.warmingUp : status === "on" ? on : off}
    </button>
  );
}

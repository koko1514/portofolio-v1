"use client";

import { useSyncExternalStore } from "react";
import { deck } from "@/lib/deck";
import { useSpeech } from "@/lib/use-speech";
import Icon from "./Icon";

/** The music switch of the two top bars. On a phone only the speaker shows. */
export default function MusicToggle() {
  const { t } = useSpeech();
  const status = useSyncExternalStore(deck.subscribe, deck.status, () => "off");
  const label = status === "loading" ? t.warmingUp : status === "on" ? t.pauseMusic : t.playMusic;
  return (
    <button className="music-toggle" aria-label={label} onClick={deck.toggle}>
      <Icon name={status === "on" ? "sound" : "mute"} />
      <span>{label}</span>
    </button>
  );
}

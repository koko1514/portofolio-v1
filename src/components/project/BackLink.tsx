"use client";

import Link from "next/link";
import { useSpeech } from "@/lib/use-speech";
import { useFromShelf } from "@/lib/way-back";
import Icon from "../Icon";

/** Back to where the visitor came from: the shelf in the story, or else AikoOS. */
export default function BackLink() {
  const { t, to } = useSpeech();
  const shelf = useFromShelf();
  const [lead, place] = shelf ? t.backToLibrary : t.backToOs;
  return (
    // the story scrolls to its own place
    <Link href={to(shelf ? "/" : "/#desktop")} scroll={!shelf}>
      <Icon name="desktop" />
      <b>
        <span>{lead}</span>
        {place}
      </b>
    </Link>
  );
}

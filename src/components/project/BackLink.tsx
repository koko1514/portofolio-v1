"use client";

import Link from "next/link";
import { useFromShelf } from "@/lib/way-back";
import Icon from "../Icon";

/** Back to where the visitor came from: the shelf in the story, or else AikoOS. */
export default function BackLink() {
  const shelf = useFromShelf();
  return (
    // the story scrolls to its own place
    <Link href={shelf ? "/" : "/#desktop"} scroll={!shelf}>
      <Icon name="desktop" />
      <b>
        <span>{shelf ? "Back to the " : "Back to "}</span>
        {shelf ? "library" : "AikoOS"}
      </b>
    </Link>
  );
}

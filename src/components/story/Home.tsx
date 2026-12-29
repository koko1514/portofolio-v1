"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isHome, langOf } from "@/lib/lang";

const Story = dynamic(() => import("./Story"));

/**
 * The home page. It lives in the layout instead of the page, so it stays in memory once it has been visited:
 * the browser's Back button then returns to the same spot, without the loading screen.
 */
export default function Home() {
  const path = usePathname();
  const lang = langOf(path);
  const shown = isHome(path);
  const [visited, setVisited] = useState(shown);
  if (shown && !visited) setVisited(true);
  useEffect(() => void (document.documentElement.lang = lang), [lang]);
  return visited ? <Story shown={shown} /> : null;
}

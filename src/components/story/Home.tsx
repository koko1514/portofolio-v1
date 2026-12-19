"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useState } from "react";

const Story = dynamic(() => import("./Story"));

/**
 * The home page. It lives in the layout instead of the page, so it stays in memory once it has been visited:
 * the browser's Back button then returns to the same spot, without the loading screen.
 */
export default function Home() {
  const shown = usePathname() === "/";
  const [visited, setVisited] = useState(shown);
  if (shown && !visited) setVisited(true);
  return visited ? <Story shown={shown} /> : null;
}

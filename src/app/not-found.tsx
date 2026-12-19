import type { Metadata } from "next";
import NoSignal from "@/components/static/NoSignal";

export const metadata: Metadata = { title: "No signal (404)" };

export default function NotFound() {
  return <NoSignal />;
}

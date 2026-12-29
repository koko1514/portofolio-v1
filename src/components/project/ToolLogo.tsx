import { LOGOS } from "@/lib/logos";

export default function ToolLogo({ name }: { name: string }) {
  const { path, color } = LOGOS[name];
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill={color} aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

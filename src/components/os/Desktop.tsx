"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { deck } from "@/lib/deck";
import { PALETTE } from "@/lib/palette";
import ContactMenu from "../ContactMenu";
import PixelIcon from "../Icon";
import MusicToggle from "../MusicToggle";
import { playGhosts } from "./ghosts";
import About from "./programs/About";
import Coachbuilding from "./programs/Coachbuilding";
import DaftarTonton from "./programs/DaftarTonton";
import LeadTime from "./programs/LeadTime";
import Music from "./programs/Music";
import Projects from "./programs/Projects";
import { programs, type Program, type ProgramId } from "./registry";
import Wallpaper from "./Wallpaper";
import Window from "./Window";
import "./desktop.css";

export type DesktopHandle = { open(id: ProgramId): void; closeAll(): void };

type Props = {
  active: boolean;
  /** Fades in slowly, over a picture that is not its own wallpaper. */
  soft?: boolean;
  /** Goes back to the 3D desk. Left out while there is no desk to go back to. */
  onLeave?: () => void;
  ref: Ref<DesktopHandle>;
};

export default function Desktop({ active, soft, onLeave, ref }: Props) {
  // open windows, the last one is on top
  const [stack, setStack] = useState<ProgramId[]>([]);
  const layer = useRef<HTMLDivElement>(null);
  const icons = useRef<HTMLElement>(null);
  const windows = useRef<HTMLDivElement>(null);
  const top = stack.at(-1);

  const iconOf = (id: ProgramId) =>
    icons.current!.querySelector<HTMLElement>(`[data-program="${id}"]`)!;
  const iconRect = (id: ProgramId) => iconOf(id).querySelector("svg")!.getBoundingClientRect();
  const windowOf = (id: ProgramId) => windows.current!.querySelector(`[data-window="${id}"]`);
  const raise = (id: ProgramId) => setStack((s) => [...s.filter((x) => x !== id), id]);

  function open(id: ProgramId) {
    windowOf(id)?.querySelector<HTMLElement>(".win-close")?.focus({ preventScroll: true });
    raise(id);
  }

  function close(id: ProgramId) {
    const win = windowOf(id);
    if (win) playGhosts(layer.current!, win.getBoundingClientRect(), iconRect(id));
    setStack((s) => s.filter((x) => x !== id));
    iconOf(id).focus({ preventScroll: true });
  }

  /** One after the other, from the top one down. On a phone only the top one can be seen. */
  function closeEach() {
    if (innerWidth <= 760 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      close(top!);
      setStack([]);
    } else [...stack].reverse().forEach((id, i) => setTimeout(() => close(id), i * 90));
  }

  useImperativeHandle(ref, () => ({ open, closeAll: () => setStack([]) }));

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (top) close(top);
        else onLeave?.();
      } else if (top === "music" && e.key >= "1" && e.key <= "4") deck.hit(Number(e.key) - 1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const contents: Record<ProgramId, React.ReactNode> = {
    "lead-time": <LeadTime />,
    "daftar-tonton": <DaftarTonton />,
    about: <About onMusic={() => open("music")} />,
    music: <Music />,
    coachbuilding: <Coachbuilding />,
    projects: <Projects onOpen={open} />,
  };

  return (
    <main className={`os ${active ? "is-on" : ""} ${soft ? "is-soft" : ""}`} aria-label="AikoOS">
      <Wallpaper active={active} />
      <div className="os-bar">
        {onLeave ? (
          <button onClick={onLeave}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 8 8"
              fill="currentColor"
              shapeRendering="crispEdges"
              aria-hidden="true"
            >
              <path d="M3 0h2v1h1v1h1v1h1v1H0V3h1V2h1V1h1zM0 6h8v2H0z" />
            </svg>
            Back to the desk
          </button>
        ) : (
          <strong>AikoOS</strong>
        )}
        <span />
        {stack.length > 1 && (
          <button className="close-all" aria-label="Close all windows" onClick={closeEach}>
            <PixelIcon name="windows" />
            <span>Close all</span>
          </button>
        )}
        <MusicToggle />
        <ContactMenu />
      </div>

      <nav className="os-icons" aria-label="Programs" ref={icons}>
        {programs.map((p) => (
          <Icon key={p.id} program={p} open={stack.includes(p.id)} onOpen={() => open(p.id)} />
        ))}
      </nav>

      <div ref={windows}>
        {programs
          .filter((p) => stack.includes(p.id))
          .map((p) => (
            <Window
              key={p.id}
              program={p}
              order={stack.indexOf(p.id)}
              isTop={p.id === top}
              from={() => iconRect(p.id)}
              ghosts={layer}
              onRaise={() => raise(p.id)}
              onClose={() => close(p.id)}
            >
              {contents[p.id]}
            </Window>
          ))}
      </div>
      <div ref={layer} aria-hidden="true" />
    </main>
  );
}

/** Opens a window. Projects are real links, so they also work in a new tab, for search engines and without JavaScript. */
function Icon({ program, open, onOpen }: { program: Program; open: boolean; onOpen: () => void }) {
  const picture = (
    <>
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
        {program.icon.map(([colour, x, y, width, height], i) => (
          <rect key={i} fill={PALETTE[colour]} x={x} y={y} width={width} height={height} />
        ))}
      </svg>
      <span>{program.label}</span>
    </>
  );
  const shared = { "data-program": program.id, className: open ? "is-open" : undefined };
  if (!program.href)
    return (
      <button {...shared} onClick={onOpen}>
        {picture}
      </button>
    );
  return (
    <a
      {...shared}
      href={program.href}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onOpen();
      }}
    >
      {picture}
    </a>
  );
}

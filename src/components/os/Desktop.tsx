"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { deck } from "@/lib/deck";
import { PALETTE } from "@/lib/palette";
import { useSpeech } from "@/lib/use-speech";
import ContactMenu from "../ContactMenu";
import PixelIcon from "../Icon";
import LangSwitch from "../LangSwitch";
import MusicToggle from "../MusicToggle";
import { playGhosts } from "./ghosts";
import About from "./programs/About";
import Coachbuilding from "./programs/Coachbuilding";
import DaftarTonton from "./programs/DaftarTonton";
import LeadTime from "./programs/LeadTime";
import Music from "./programs/Music";
import Projects from "./programs/Projects";
import Tools from "./programs/Tools";
import { nameOf, programs, type Program, type ProgramId } from "./registry";
import Wallpaper from "./Wallpaper";
import Window from "./Window";
import "./desktop.css";

export type DesktopHandle = { open(id: ProgramId): void; closeAll(): void };

type Props = {
  active: boolean;
  /** Fades in slowly, over a picture that is not its own wallpaper. */
  soft?: boolean;
  /** The tool that the Tools window starts with. A new `count` makes it start again. */
  tool?: { name: string; count: number };
  /** Goes back to the 3D desk. Left out while there is no desk to go back to. */
  onLeave?: () => void;
  ref: Ref<DesktopHandle>;
};

export default function Desktop({ active, soft, tool, onLeave, ref }: Props) {
  const { t } = useSpeech();
  // windows on the desktop, the last one is on top
  const [stack, setStack] = useState<ProgramId[]>([]);
  /** Windows inside their icons. They keep their place and what was going on in them. */
  const [away, setAway] = useState<ProgramId[]>([]);
  const layer = useRef<HTMLDivElement>(null);
  const icons = useRef<HTMLElement>(null);
  const windows = useRef<HTMLDivElement>(null);
  const top = stack.at(-1);

  const iconOf = (id: ProgramId) =>
    icons.current!.querySelector<HTMLElement>(`[data-program="${id}"]`)!;
  const iconRect = (id: ProgramId) => iconOf(id).querySelector("svg")!.getBoundingClientRect();
  const windowOf = (id: ProgramId) => windows.current!.querySelector(`[data-window="${id}"]`);
  function raise(id: ProgramId) {
    setAway((a) => a.filter((x) => x !== id));
    setStack((s) => [...s.filter((x) => x !== id), id]);
  }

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

  /** An icon opens its window, brings it to the front, or takes it back in when it is in front already. */
  function press(id: ProgramId) {
    if (id !== top) return open(id);
    close(id);
    setAway((a) => [...a, id]);
  }

  /** One after the other, from the top one down. On a phone only the top one can be seen. */
  function closeEach() {
    setAway([]);
    if (!top) return;
    if (innerWidth <= 760 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      close(top);
      setStack([]);
    } else [...stack].reverse().forEach((id, i) => setTimeout(() => close(id), i * 90));
  }

  function closeAll() {
    setStack([]);
    setAway([]);
  }
  useImperativeHandle(ref, () => ({ open, closeAll }));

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
    tools: <Tools key={tool?.count} first={tool?.name} />,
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
            {soft ? t.os.toStory : t.os.toDesk}
          </button>
        ) : (
          <strong>AikoOS</strong>
        )}
        <span />
        {stack.length + away.length > 1 && (
          <button className="close-all" aria-label={t.os.closeAllWindows} onClick={closeEach}>
            <PixelIcon name="windows" />
            <span>{t.os.closeAll}</span>
          </button>
        )}
        <LangSwitch />
        <MusicToggle />
        <ContactMenu />
      </div>

      <nav className="os-icons" aria-label={t.os.programs} ref={icons}>
        {programs.map((p) => (
          <Icon
            key={p.id}
            program={p}
            open={stack.includes(p.id)}
            away={away.includes(p.id)}
            onPress={() => press(p.id)}
          />
        ))}
      </nav>

      <div ref={windows}>
        {programs
          .filter((p) => stack.includes(p.id) || away.includes(p.id))
          .map((p) => (
            <Window
              key={p.id}
              program={p}
              order={stack.indexOf(p.id)}
              isTop={p.id === top}
              away={away.includes(p.id)}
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

type IconProps = { program: Program; open: boolean; away: boolean; onPress: () => void };

/** Opens a window and takes it back in. Projects are real links, so they also work in a new tab, for search engines and without JavaScript. */
function Icon({ program, open, away, onPress }: IconProps) {
  const { t, to } = useSpeech();
  const picture = (
    <>
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
        {program.icon.map(([colour, x, y, width, height], i) => (
          <rect key={i} fill={PALETTE[colour]} x={x} y={y} width={width} height={height} />
        ))}
      </svg>
      <span>{nameOf(program, t)}</span>
    </>
  );
  const shared = {
    "data-program": program.id,
    "aria-expanded": open,
    className: open ? "is-open" : away ? "is-away" : undefined,
  };
  // the second half of a double click would take the window straight back in
  const onClick = (e: React.MouseEvent) => {
    if (e.detail < 2) onPress();
  };
  if (!program.href)
    return (
      <button {...shared} onClick={onClick}>
        {picture}
      </button>
    );
  return (
    <a
      {...shared}
      href={to(program.href)}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onClick(e);
      }}
    >
      {picture}
    </a>
  );
}

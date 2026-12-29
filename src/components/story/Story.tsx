"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { projectBySlug } from "@/lib/data";
import { deck } from "@/lib/deck";
import { inLang, isHome, langOf } from "@/lib/lang";
import { STRIPES } from "@/lib/palette";
import { SPEECH } from "@/lib/speech";
import { useSpeech } from "@/lib/use-speech";
import { setFromShelf } from "@/lib/way-back";
import Desktop, { type DesktopHandle } from "../os/Desktop";
import ContactMenu from "../ContactMenu";
import Icon from "../Icon";
import LangSwitch from "../LangSwitch";
import MusicToggle from "../MusicToggle";
import { isProgram, type ProgramId } from "../os/registry";
import { captionsIn } from "./content";
import type { Engine } from "./engine";
import { cover, reveal, shrink, uncover } from "./passage";
import { createProgress, loadFonts, loadImage } from "./load";
import { TRACK } from "./timeline";
import "./story.css";

/** Keeps the address in step, so Back and Reload return to AikoOS when the visitor was there. */
function remember(desktop: boolean) {
  const url = inLang(desktop ? "/#desktop" : "/", langOf(location.pathname));
  if (location.pathname + location.hash !== url) history.replaceState(null, "", url);
}

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** `shown` is false while another page of the site is open. The story then waits, so coming back needs no loading. */
export default function Story({ shown }: { shown: boolean }) {
  const router = useRouter();
  const path = usePathname();
  const speech = useSpeech();
  const { t, person, to } = speech;
  /** The project page the visitor was on last. */
  const project = useRef<ReturnType<typeof projectBySlug>>(undefined);
  const canvas = useRef<HTMLCanvasElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const loading = useRef<HTMLDivElement>(null);
  const desk = useRef<DesktopHandle>(null);
  const engine = useRef<Engine | null>(null);
  /** The visitor is in AikoOS, whether or not the 3D desk is there yet. */
  const inside = useRef(false);
  const visible = useRef(shown);
  /** Lets the story begin, once the visitor has said yes or no to music. */
  const answered = useRef<() => void>(null);
  /** The answer can come before the page is ready to listen for it. */
  const replied = useRef(false);

  const [loader, setLoader] = useState<"on" | "leaving" | "off">("on");
  const [asking, setAsking] = useState(true);
  const [desktop, setDesktop] = useState(false);
  const [soft, setSoft] = useState(false);
  /** The tool that was picked in the story, and how many were picked so far. */
  const [tool, setTool] = useState<{ name: string; count: number }>();
  const [room, setRoom] = useState<"loading" | "ready" | "failed">("loading");

  // browsers only allow sound after a click, so the answer is also what starts the music
  function answer(music: boolean) {
    if (!asking) return; // a double click would switch it off again
    setAsking(false);
    replied.current = true;
    answered.current?.();
    if (music) void deck.toggle();
  }

  function enterDesktop(first?: ProgramId) {
    inside.current = true;
    setDesktop(true);
    if (first) setTimeout(() => inside.current && desk.current?.open(first), 260);
    if (visible.current) remember(true);
  }

  useEffect(() => {
    const abort = new AbortController();
    const { signal } = abort;
    const still = calm();
    let first: ProgramId | undefined;

    async function load() {
      const answer = new Promise<void>((resolve) => {
        answered.current = resolve;
        if (replied.current) resolve();
      });
      const progress = createProgress(loading.current!, signal);
      const [{ createEngine }, dashboard, posters, portrait] = await Promise.all([
        import("./engine").then((m) => (progress.set(0, 0.8), m)),
        loadImage("/img/erp-truck-wall.webp", signal, () => {}),
        loadImage("/img/posters.webp", signal, (v) => progress.set(2, v)),
        loadImage("/img/portrait.webp", signal, (v) => progress.set(3, v)),
        loadFonts((v) => progress.set(1, v)),
      ]);
      // building the scenes is heavy work, and would make the fade stutter
      await progress.entered;
      if (signal.aborted) return;
      const made = createEngine({
        canvas: canvas.current!,
        track: track.current!,
        captions: words.current!,
        meter: meter.current!,
        images: { dashboard, posters, portrait },
        still,
        speech: SPEECH[langOf(location.pathname)],
        onPick: (id) => (first = id),
        onTool: (name) => {
          setTool((before) => ({ name, count: (before?.count ?? 0) + 1 }));
          first = "tools";
        },
        onProject: async (slug) => {
          const page = inLang(`/projects/${slug}`, langOf(location.pathname));
          router.prefetch(page);
          if (!still) await cover(projectBySlug(slug)!.color);
          if (!visible.current) return uncover();
          router.push(page);
          // the page never came: the disk goes back
          setTimeout(() => visible.current && engine.current?.giveUp(slug), 8000);
        },
        onDesktop: (open, fade) => {
          setSoft(fade);
          if (open) {
            enterDesktop(first);
            first = undefined;
          } else {
            inside.current = false;
            setDesktop(false);
            remember(false);
          }
        },
      });
      engine.current = made;
      made.show(visible.current);
      signal.addEventListener("abort", made.destroy);
      await made.warmUp((v) => progress.set(0, 0.8 + 0.2 * v), signal);
      if (!inside.current) await Promise.all([progress.full, answer]);
      if (signal.aborted) return;
      setRoom("ready");
      if (inside.current) made.start("desktop");
      else {
        made.start("intro");
        // two frames later the 3D stripes are under the loading stripes, and these can fade
        requestAnimationFrame(() => requestAnimationFrame(() => setLoader("leaving")));
      }
    }

    async function begin() {
      history.scrollRestoration = "manual";
      const hash = location.hash.slice(1);
      await Promise.resolve();
      if (signal.aborted) return;
      if (still || hash === "desktop" || isProgram(hash)) {
        setLoader("off");
        enterDesktop(isProgram(hash) ? hash : undefined);
      }
      try {
        await load();
      } catch (error) {
        if (signal.aborted) return;
        // no 3D on this device or connection: everything is in AikoOS as well
        console.warn("The 3D desk could not start, so AikoOS opened instead.", error);
        setRoom("failed");
        setLoader("off");
        if (!inside.current) enterDesktop();
      }
    }
    void begin();

    return () => {
      abort.abort();
      engine.current = null;
      inside.current = false;
      history.scrollRestoration = "auto";
      deck.stop();
    };
  }, [router]);

  useLayoutEffect(() => deck.background(!shown), [shown]);

  useLayoutEffect(() => {
    if (!isHome(path)) project.current = projectBySlug(inLang(path, "en").split("/")[2]);
  }, [path]);

  useLayoutEffect(() => engine.current?.speak(speech), [speech]);

  useLayoutEffect(() => {
    if (visible.current === shown) return;
    visible.current = shown;
    if (!shown) {
      history.scrollRestoration = "auto";
      setFromShelf(!!engine.current?.atShelf());
      engine.current?.show(false);
      reveal();
      return;
    }
    history.scrollRestoration = "manual";
    setLoader((now) => (now === "leaving" ? "off" : now)); // its fade stops when the page is hidden
    const hash = location.hash.slice(1);
    const first = isProgram(hash) ? hash : undefined;
    const toDesktop = hash === "desktop" || !!first;
    const made = engine.current;
    const seen = project.current;
    if (seen && !toDesktop && made?.atShelf() && !calm()) {
      made.putBack(seen.slug);
      shrink(seen.color);
    }
    made?.show(true, toDesktop);
    if (toDesktop && !inside.current) {
      setLoader("off");
      enterDesktop(first);
    } else if (first) {
      desk.current?.open(first);
      remember(true);
    }
  }, [shown]);

  function leaveDesktop() {
    desk.current?.closeAll();
    engine.current?.toDesk();
  }

  return (
    <div className="story" hidden={!shown}>
      <h1 className="sr-only">
        {person.name}, {person.headline}
      </h1>
      {/* hidden at first, because the warm-up draws every scene once */}
      <canvas
        ref={canvas}
        className={room === "ready" ? "story-view" : "story-view is-off"}
        aria-hidden="true"
      />

      {loader !== "off" && (
        <div
          ref={loading}
          className={loader === "leaving" ? "loader is-leaving" : "loader"}
          role="status"
          aria-label={t.story.loading}
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget) setLoader("off");
          }}
        >
          {t.story.lanes.map((name, i) => (
            <div key={i} style={{ "--c": STRIPES[i], "--i": i } as React.CSSProperties}>
              <span aria-hidden="true">{name}</span>
              <i aria-hidden="true">
                <span>{name}</span>
              </i>
            </div>
          ))}
          <p aria-hidden="true">
            <b>0</b>%
          </p>
        </div>
      )}

      {loader !== "off" && (
        <section className={asking ? "ask" : "ask is-off"}>
          <h2>{t.story.ask}</h2>
          <button onClick={() => answer(true)}>
            <Icon name="sound" pixel={3} />
            {t.story.yes}
          </button>
          <button onClick={() => answer(false)}>
            <Icon name="mute" pixel={3} />
            {t.story.no}
          </button>
        </section>
      )}

      <header className={desktop || loader === "on" ? "story-bar is-off" : "story-bar"}>
        <Link href={to("/projects")}>
          <Icon name="folder" />
          {t.projects}
        </Link>
        <ContactMenu />
        <span />
        <LangSwitch />
        <MusicToggle />
        <button onClick={() => engine.current?.toDesktop()}>
          <Icon name="desktop" />
          <b>
            <i>{t.openDesktop[0]}</i>
            <span>{t.openDesktop[1]}</span>
            {t.openDesktop[2]}
          </b>
        </button>
      </header>

      <div ref={words}>
        {captionsIn(speech).map((c) => (
          <section
            key={c.from}
            className={`caption ${c.width ?? ""}`}
            data-from={c.from}
            data-to={c.to}
          >
            <h2 aria-label={c.title}>
              {c.title.split(" ").map((word, i) => (
                <span key={i} aria-hidden="true">
                  <i>{word}</i>{" "}
                </span>
              ))}
            </h2>
            {c.body}
          </section>
        ))}
      </div>
      <div ref={meter} className="meter" aria-hidden="true">
        <b>0.0</b>
        <span>{t.story.meter.days}</span>
      </div>
      {room !== "failed" && <div ref={track} style={{ height: `${TRACK * 100}vh` }} />}

      <Desktop
        ref={desk}
        active={desktop && shown}
        soft={soft}
        tool={tool}
        onLeave={room === "ready" ? leaveDesktop : undefined}
      />
      <noscript>
        <style>
          {
            ".loader,.ask,.story-bar{display:none!important}.os{opacity:1!important;visibility:visible!important}.os .os-bar,.os .os-icons>*{opacity:1!important;transform:none!important}"
          }
        </style>
      </noscript>
    </div>
  );
}

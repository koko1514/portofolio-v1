import * as THREE from "three";
import { deck } from "@/lib/deck";
import { createKeySound } from "@/lib/key-sound";
import { clamp, lerp, seg, smooth, smoother } from "@/lib/math";
import type { ProjectSlug } from "@/lib/data";
import type { Speech } from "@/lib/speech";
import type { ProgramId } from "../os/registry";
import { lens, pixelSize, widen } from "./camera";
import { createCaptions, createMeter } from "./captions";
import { createRoom, GLASS, seenGlass } from "./room";
import { createLastScreen, createScreen } from "./screen";
import {
  CLOTH,
  DIVE,
  DROP,
  END,
  IN,
  isSmall,
  isTall,
  OUT,
  TOOLS,
  TRACK,
  TRUCK,
  type View,
} from "./timeline";
import { createWorld } from "./world";

export type Images = {
  dashboard: HTMLImageElement;
  posters: HTMLImageElement;
  portrait: HTMLImageElement;
};

type Options = {
  canvas: HTMLCanvasElement;
  /** The tall element that gives the page its scroll length. */
  track: HTMLElement;
  captions: HTMLElement;
  meter: HTMLElement;
  images: Images;
  still: boolean;
  speech: Speech;
  /** The camera entered or left AikoOS. `soft`: it fades in over a scene of the story. */
  onDesktop: (open: boolean, soft: boolean) => void;
  /** Someone picked a disk on the desk. */
  onPick: (id: ProgramId) => void;
  /** Someone picked a disk on the shelf, and it is now in front of the camera. */
  onProject: (slug: ProjectSlug) => void;
  /** Someone picked a tool from the toolbox. */
  onTool: (name: string) => void;
};

export type Engine = ReturnType<typeof createEngine>;

const FOV = 32;
const ZOOM = 1.5; // seconds from the desk straight into the screen
const FLY = 0.65; // seconds a disk takes from the shelf to the camera, and back
const HOLD = 0.3; // seconds the camera holds it, while the colour of the page shrinks into it
const FADE = 900; // milliseconds, a little longer than the fade of .is-soft in desktop.css
const HALF = Math.tan((FOV * Math.PI) / 360); // half the height the desk camera sees at distance 1
const MELT = 0.7; // screens of scroll in which the glass and the world behind it melt together

export function createEngine(o: Options) {
  const { canvas, still } = o;
  const view: View = { width: innerWidth, height: innerHeight };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const screen = createScreen();
  const lastScreen = createLastScreen();
  const [screenTexture, lastTexture] = [screen, lastScreen].map(({ canvas: picture }) => {
    const texture = new THREE.CanvasTexture(picture);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    return texture;
  });
  const tube = new THREE.WebGLRenderTarget(400, 266, { magFilter: THREE.NearestFilter });

  const room = createRoom(view, screenTexture, o.speech);
  room.glass.world.value = tube.texture;
  const world = createWorld(renderer, view, o.images, still, o.speech);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 120);
  let speech = o.speech;
  let showCaptions = createCaptions(o.captions);
  const showMeter = createMeter(o.meter);

  let unit = 1; // pixels of scroll per screen. it does not change when a phone hides its address bar
  let u = 0; // where the story is, following the scroll with a little delay
  let speed = 0;
  let intro = 9; // seconds since the loading stripes handed over
  let desktop = false;
  let desktopSince = 0;
  let zoom: number | null = null; // from 0 to 1 while a button takes the camera into the screen, without any scrolling
  let closing = false; // the same way back, out of the screen
  let origin: number | null = null; // where AikoOS was opened from. null: by scrolling to the end
  let soft = false; // AikoOS fades in over the last picture of the story
  let flight: { slug: ProjectSlug; at: number; out: boolean; wait: number } | null = null;
  let hovered: ProgramId | null = null;
  let under: number | null = null; // the key below the pointer
  let held: number | null = null; // the key that is pressed
  let typed = false; // the last press landed on a key
  let touch = false;
  const keySound = createKeySound();
  const pointer = { x: 0, y: 0, lit: false };
  let touchedAt = -9999;
  const sway = { x: 0, y: 0 };
  let last = performance.now();
  let frameId = 0;
  let shown = true; // false while the visitor reads another page of the site
  let started = false;
  let place = 0; // how far the page is scrolled, in screens, to return to after that

  function size() {
    if (!shown) return;
    view.width = innerWidth;
    view.height = innerHeight;
    const before = unit;
    unit = o.track.offsetHeight / TRACK;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isSmall(view) ? 1.5 : 2));
    renderer.setSize(view.width, view.height, false);
    camera.aspect = view.width / view.height;
    room.resize();
    lastScreen.resize(view);
    lastTexture.dispose(); // its size has changed
    if (started && unit !== before) jump(place); // the page is longer or shorter now
  }
  function jump(screens: number) {
    place = screens;
    if (shown) scrollTo({ top: screens * unit, behavior: "instant" });
  }

  function setDesktop(open: boolean) {
    if (desktop === open) return;
    desktop = open;
    desktopSince = performance.now();
    hovered = under = null;
    release();
    document.body.style.cursor = "";
    o.onDesktop(open, soft);
    if (!open) {
      soft = false;
      origin = null;
    }
  }

  /** Straight to AikoOS: the camera falls into the screen it is looking at, or the scene it is in fades. */
  function toDesktop() {
    if (desktop) return;
    if (zoom !== null) {
      if (closing) origin = u;
      closing = false;
      return;
    }
    origin = place < DIVE ? place : null;
    if (!still && atDesk() && u < DIVE) {
      zoom = 0;
      hovered = under = null;
      release();
      document.body.style.cursor = "";
      return;
    }
    if (u < DIVE) {
      soft = true;
      u = END + 0.2;
    }
    jump(END + 0.25);
  }

  /** Out of AikoOS: back to where it was opened, or from the end of the story all the way to its beginning. */
  function toDesk() {
    if (origin === null) return jump(0);
    u = origin;
    jump(origin);
    if (still || soft || !atDesk()) return;
    zoom = 1;
    closing = true;
  }

  /** The story opens and closes the filter of the music, when the sound is on. */
  function tone(w: number, near: number) {
    if (desktop) return deck.setTone(18000);
    // from the desk you hear a small speaker, and the sound shrinks with the picture when the story begins
    if (u < IN || u > OUT) return deck.setTone(1200 * 15 ** near);
    const build = seg(w, 11, DROP);
    if (w > 10.6 && w < DROP) return deck.setTone(220 * 16 ** build, 0.25 * (1 - build));
    deck.setTone(w >= DROP && w < 13.2 ? 18000 : 2600);
  }

  function follow(dt: number, introPull: number) {
    const goal = introPull > 0 ? 0 : scrollY / unit;
    const gap = goal - u;
    const step = gap * (1 - Math.exp(-dt * (still ? 60 : 7)));
    const limit = dt * (Math.abs(gap) > 3 ? Math.max(11, Math.abs(gap) * 1.1) : 6);
    const before = u;
    u = Math.abs(gap) < 0.0004 ? goal : u + clamp(step, -limit, limit);
    speed = lerp(speed, Math.min(1, Math.abs(u - before) / Math.max(dt, 0.001) / 5), 0.2);
  }

  /** With an opacity below 1 it lies over the glass, which shows the same view in larger pixels. */
  function drawInside(w: number, t: number, dt: number, opacity: number) {
    const { width, height } = view;
    world.update(w, t);
    // the pointer moves the camera only after the melt, and no longer before the next one
    const end = OUT - CLOTH;
    const loose = smooth(seg(w + TRUCK, MELT, 1.8)) * (1 - smooth(seg(w, end - 1.8, end - MELT)));
    const calm = flight ? 1 - flight.at : 1;
    world.camera.position.x += sway.x * 1.6 * loose * calm;
    world.camera.position.y -= sway.y * 1.1 * loose * calm;
    world.setSplit(0.004 + speed * 0.05 * loose);
    const pixel = pixelSize(w, width < 760);
    world.render(
      null,
      Math.ceil(width / pixel),
      Math.ceil(height / pixel),
      undefined,
      camera.aspect,
      opacity,
    );
    // a finger leaves the light on for a moment
    if (touch) pointer.lit = t * 1000 - touchedAt < 1600;
    const lit = world.light(w, still ? 0 : t, dt, pixel, pointer);
    const looks = !flight && pointer.lit && !touch;
    const found =
      looks &&
      ((atShelf() && world.pick(pointer.x, pointer.y)) ||
        (atToolbox() && world.pickTool(pointer.x, pointer.y)));
    if (!found) world.unpick();
    canvas.style.cursor = lit ? "none" : found ? "var(--cursor-press)" : "";
  }

  function drawDesk(w: number, t: number, introPull: number, flat: number) {
    const aspect = camera.aspect;
    const small = isSmall(view);
    const narrow = aspect < 1.35;
    if (!atDesk()) under = null;
    room.update(u, hovered, under, held);

    // `far` fits the whole desk, `near` puts the glass exactly around the window
    const far = Math.max(small ? 28 : 21, (small ? 9.6 : 17.6) / (2 * HALF * aspect));
    const near = GLASS + seenGlass(aspect).height / (2 * HALF);
    const scrolled =
      u < OUT ? seg(u, 2.15, IN) : u < DIVE ? 1 - seg(u, OUT, OUT + 1.8) : seg(u, DIVE, END - 0.3);
    const dive = Math.max(scrolled, zoom ?? 0);
    const e = Math.max(introPull, smoother(dive));
    const q = 1 - e;

    const inside = u < OUT ? smooth(seg(u, 2.5, 2.95)) : 1 - smooth(seg(u, OUT + 1.3, OUT + 1.9));
    if (inside > 0) {
      world.update(w, t);
      world.setSplit(0.004);
      const visible = (near - GLASS) * 2 * HALF;
      const fov = Math.min(150, widen(lens(isTall(view)), 3 / visible));
      world.render(tube, 400, 266, fov, 1.5);
    }
    if (inside < 1) {
      const after = u > OUT || zoom !== null;
      if (after) lastScreen.draw(zoom ?? seg(u, DIVE, END - 0.3), still ? 0 : t, u > OUT, speech);
      else screen.draw(u, still ? 0 : t, flat, speech);
      const texture = after ? lastTexture : screenTexture;
      texture.needsUpdate = true;
      room.glass.picture.value = texture;
      room.glass.fit.value.set(after ? lastScreen.fit.x : 1, after ? lastScreen.fit.y : 1);
    }
    room.glass.inside.value = inside;
    room.glass.time.value = still ? 0 : t;
    room.glass.effect.value = 1 - Math.max(seg(dive, 0.8, 1), seg(introPull, 0.5, 1));

    const opening = smooth(seg(u, 0, 1.3));
    const lean = Math.sin(Math.PI * seg(u, 1.5, 2.5)); // leans over to watch the disk go in
    const y = lerp(small ? 4.6 : 3.75, 3.75, e);
    camera.fov = FOV + 26 * Math.sin(Math.PI * e) * q;
    camera.updateProjectionMatrix();
    const away = far * lerp(narrow ? 1 : 0.86, 1, opening) - lean * far * 0.16;
    camera.position.set(
      (sway.x * 3.4 + lerp(narrow ? 0 : -3.2, 0, opening) + lean * (small ? 0.6 : 2.6)) * q,
      y + ((small ? 3.4 : 1.5) - sway.y * 1.4 - lerp(1.7, 0, opening) - lean * 0.9) * q,
      lerp(away, near, e),
    );
    camera.lookAt(lean * (small ? 0.3 : 1) * q, y - lean * 0.9 * q, 0);
    camera.rotateZ(Math.sin(Math.PI * e) * -0.2);
    renderer.shadowMap.autoUpdate = q > 0; // nothing but the glass is in view at 0
    renderer.render(room.scene, camera);
  }

  /** Takes a disk off the shelf (`out`), or puts it back. */
  function fly(slug: ProjectSlug, out: boolean) {
    flight = { slug, out, at: out ? 0 : 1, wait: out ? 0 : HOLD };
    world.unpick();
    canvas.style.cursor = "";
  }
  function land() {
    flight = null;
    world.setFlight(null);
    o.captions.style.opacity = "";
  }
  function moveDisk(dt: number) {
    if (!flight) return;
    if (flight.wait > 0) flight.wait -= dt;
    else {
      const before = flight.at;
      flight.at = clamp(before + ((flight.out ? 1 : -1) * dt) / FLY);
      if (flight.out && flight.at === 1 && before < 1) o.onProject(flight.slug);
      if (!flight.out && flight.at === 0) return land();
    }
    world.setFlight(flight);
    o.captions.style.opacity = String(1 - Math.min(1, flight.at * 2));
  }

  function frame(now: number) {
    frameId = requestAnimationFrame(frame);
    const dt = clamp((now - last) / 1000, 0, 0.12);
    const t = now / 1000;
    last = now;
    deck.tick(now);
    moveDisk(dt);
    if (innerHeight === view.height && !flight) place = scrollY / unit; // or else size() is about to run

    intro += dt * (scrollY > 60 ? 2.2 : 1);
    if (scrollY > unit * 2) intro = 9;
    const flat = 1 - smooth(seg(intro, 0.25, 1.05));
    const introPull = 1 - smoother(seg(intro, 0.95, 2.9));

    if (flight)
      speed = 0; // the story waits until the disk is back
    else if (zoom === null) follow(dt, introPull);
    else if (!flat) zoom = clamp(zoom + ((closing ? -1 : 1) * dt) / ZOOM);
    if (closing && zoom === 0) {
      zoom = null;
      closing = false;
    } else if (!closing && zoom === 1) {
      zoom = null;
      u = END + 0.2;
      jump(END + 0.25);
    }
    const w = Math.min(u, OUT) - CLOTH;
    setDesktop(u > END - 0.25);
    tone(w, Math.max(introPull, smoother(zoom ?? 0)));
    if (soft && now - desktopSince < FADE) return; // the scene stays as it was below the fade
    const told = u < OUT ? w : 99;
    showCaptions(told);
    showMeter(told, world.daysAt(w), speech);
    sway.x += ((still ? 0 : pointer.x) - sway.x) * 0.06;
    sway.y += ((still ? 0 : pointer.y) - sway.y) * 0.06;

    if (desktop && (soft || now - desktopSince > 400)) return;
    const deep = u < OUT ? smooth(Math.min(seg(u, IN, IN + MELT), seg(OUT - u, 0, MELT))) : 0;
    if (deep < 1) drawDesk(w, t, introPull, flat);
    if (deep > 0) drawInside(w, t, dt, deep);
    else canvas.style.cursor = "";
  }

  /** The camera looks at the desk, before or after the story, so the keyboard can be used. */
  const atDesk = () => u < 2.05 || (u > OUT + 1.8 && u < DIVE + 0.3);
  /** The shelf with every project fills the window. */
  const atShelf = () => u > CLOTH + 16.5 + TOOLS && u < OUT - MELT / 2;
  /** Every tool is out of the toolbox. */
  const atToolbox = () => u > CLOTH + 17.1 && u < CLOTH + 15.6 + TOOLS;
  function pick(e: MouseEvent) {
    if (!atDesk() || zoom !== null) return {};
    const { disk, key } = room.at(e.clientX, e.clientY, camera);
    return { disk: u > 1.4 ? undefined : disk, key };
  }
  function press(key: number) {
    const { pitch, side } = room.press(key);
    keySound.play("down", pitch, side);
    return () => keySound.play("up", pitch, side);
  }
  let lift: (() => void) | null = null;
  function release() {
    held = null;
    lift?.();
    lift = null;
  }
  const onDown = (e: PointerEvent) => {
    touch = e.pointerType === "touch";
    if (touch) aim(e);
    typed = false;
    // a finger may be about to scroll, so a touch waits for the click
    if (touch || e.button !== 0) return;
    const { key } = pick(e);
    if (key === undefined) return;
    typed = true;
    held = key;
    lift = press(key);
  };
  function aim(e: PointerEvent) {
    pointer.x = e.clientX / view.width - 0.5;
    pointer.y = e.clientY / view.height - 0.5;
    pointer.lit = e.target === canvas;
    touch = e.pointerType === "touch";
    if (touch && pointer.lit) touchedAt = performance.now();
  }
  const onLeave = () => void (pointer.lit = false);
  const onMove = (e: PointerEvent) => {
    aim(e);
    if (desktop || !shown) return;
    const { disk, key } = e.target === canvas ? pick(e) : {};
    hovered = held === null ? (disk ?? null) : null;
    under = e.pointerType === "touch" ? null : (key ?? null);
    // sliding over the keys with the button down plays them one after another
    if (held !== null && under !== null && under !== held) {
      release();
      held = under;
      lift = press(held);
    }
    document.body.style.cursor = hovered || under !== null ? "var(--cursor-press)" : "";
  };
  const onClick = (e: MouseEvent) => {
    if (typed || flight) return;
    if (atShelf()) {
      const slug = world.pick(e.clientX / view.width - 0.5, e.clientY / view.height - 0.5);
      if (slug && still) o.onProject(slug);
      else if (slug) fly(slug, true);
      return;
    }
    if (atToolbox()) {
      const name = world.pickTool(e.clientX / view.width - 0.5, e.clientY / view.height - 0.5);
      if (!name) return;
      o.onTool(name);
      return toDesktop();
    }
    const { disk: id, key } = pick(e);
    if (key !== undefined && touch) setTimeout(press(key), 110);
    else if (id === "coachbuilding") scrollTo({ top: 2.2 * unit, behavior: "smooth" });
    else if (id) {
      o.onPick(id);
      toDesktop();
    }
  };

  size();
  addEventListener("resize", size);
  addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointerdown", onDown);
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
  addEventListener("blur", release);
  canvas.addEventListener("click", onClick);

  return {
    /** Draws every scene once, so nothing has to compile in the middle of the story. */
    async warmUp(progress: (done: number) => void, signal: AbortSignal) {
      const scenes = [-3.6, -2, 2.5, 4.6, 8.5, 11.6, 12.6, 14.6, 17.3, 17 + TOOLS];
      for (let i = 0; i < scenes.length && !signal.aborted; i++) {
        world.update(scenes[i], 0);
        world.render(null, Math.ceil(view.width / 3), Math.ceil(view.height / 3));
        progress((i + 1) / scenes.length);
        await new Promise((next) => setTimeout(next));
      }
    },
    /** Begins at the desk, coming out of the loading stripes, or at the end, inside AikoOS. */
    start(at: "intro" | "desktop") {
      cancelAnimationFrame(frameId);
      if (at === "desktop") {
        jump(END + 0.25);
        u = END + 0.2;
        desktop = true;
        origin = 0;
      } else {
        jump(0);
        u = 0;
        intro = still ? 9 : 0;
      }
      started = true;
      if (!shown) return;
      last = performance.now();
      frame(last);
    },
    /** Rests while another page is open, and then carries on from the same place. */
    show(on: boolean, inDesktop = desktop) {
      if (shown === on) return;
      shown = on;
      if (!on) {
        cancelAnimationFrame(frameId);
        release();
        hovered = under = null;
        zoom = null;
        closing = false;
        land();
        document.body.style.cursor = "";
        return;
      }
      size();
      if (!started) return;
      if (inDesktop !== desktop) {
        origin = inDesktop ? (atDesk() && place < DIVE ? place : 0) : null;
        place = inDesktop ? END + 0.25 : 0;
        u = inDesktop ? END + 0.2 : 0;
      }
      jump(place);
      last = performance.now();
      frame(last);
    },
    /** The visitor picked another language. The new captions are on the page already. */
    speak(next: Speech) {
      if (next === speech) return;
      speech = next;
      showCaptions = createCaptions(o.captions);
      room.speak(next);
      world.speak(next);
    },
    atShelf: () => started && !desktop && atShelf(),
    /** The visitor comes back from a project: its disk is still in front of the camera, and goes home. */
    putBack: (slug: ProjectSlug) => fly(slug, false),
    giveUp: (slug: ProjectSlug) => void (flight?.out && flight.slug === slug && fly(slug, false)),
    toDesk,
    toDesktop,
    destroy() {
      cancelAnimationFrame(frameId);
      removeEventListener("resize", size);
      removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", release);
      removeEventListener("pointercancel", release);
      removeEventListener("blur", release);
      canvas.removeEventListener("click", onClick);
      keySound.stop();
      document.body.style.cursor = "";
      deck.setTone(18000);
      renderer.dispose();
    },
  };
}

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { DISPLAY, PIXEL } from "@/lib/fonts";
import { clamp, ease, seg, smooth } from "@/lib/math";
import { makeCanvas } from "@/lib/pixels";
import { programs, type ProgramId } from "../os/registry";
import { DIVE, isSmall, OUT, type View } from "./timeline";

// The desk: a wall with my name, a computer, a keyboard, a mug and four disks.

const NIGHT = new THREE.Color("#05070f");
const DAY = new THREE.Color("#1d5a63");

const paint = (color: string, roughness = 0.7, more = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...more });
const beige = paint("#e6d7b4");
const shade = paint("#d3c094");
const dark = paint("#33272c", 0.6);

function put(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

type Size = [width: number, height: number, depth: number];
function box(
  parent: THREE.Object3D,
  [w, h, d]: Size,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
  radius = 0.1,
) {
  const r = Math.min(radius, w / 2.1, h / 2.1, d / 2.1);
  return put(parent, new RoundedBoxGeometry(w, h, d, 4, r), material, x, y, z);
}

// ---------- the wall. the stripes are calculated in the shader, so they can run along it and turn a corner
function createWall() {
  const { canvas, ctx } = makeCanvas(2400, 1600);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const painted = { value: 0 };
  const corner = { value: new THREE.Vector2(4.2, 5.6) };
  const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 1 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uPainted: painted, uCorner: corner });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vWall;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvWall = position.xy + vec2(0., 8.);",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec2 vWall; uniform float uPainted; uniform vec2 uCorner;",
      )
      .replace(
        "#include <map_fragment>",
        `vec3 wall = vec3(.0123, .1022, .1248);
        vec2 d = vWall - uCorner;
        float across, along; // distance from the first stripe, and distance painted so far
        if (d.x < 0.) { across = -d.y - 2.2; along = vWall.x + 18.; }
        else if (d.y > 0.) { across = d.x - 2.2; along = uCorner.x + 18. + (2.2 + across) * 1.571 + d.y; }
        else { across = length(d) - 2.2; along = uCorner.x + 18. + length(d) * atan(d.x, -d.y); }
        float stripe = floor((across + .36) / .72);
        if (stripe >= 0. && stripe < 4. && !(d.x < 0. && d.y > 0.) && along < uPainted - stripe * 1.6)
          wall = stripe < 1. ? vec3(.888, .376, .053) : stripe < 2. ? vec3(.807, .120, .045)
            : stripe < 3. ? vec3(.584, .038, .048) : vec3(.913, .791, .578);
        vec4 name = texture2D(map, vMapUv);
        diffuseColor.rgb = mix(wall, name.rgb, name.a);`,
      );
  };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(36, 24), material);
  mesh.position.set(0, 8, -4.2);
  mesh.receiveShadow = true;

  const UNIT = 2400 / 36;
  function letter(text: string, y: number, width: number) {
    ctx.font = `400 200px ${DISPLAY}`;
    const k = (width * UNIT) / ctx.measureText(text).width;
    ctx.font = `400 ${200 * k}px ${DISPLAY}`;
    const at = [18 * UNIT, (20 - y) * UNIT] as const;
    ctx.strokeText(text, ...at);
    ctx.fillText(text, ...at);
  }

  return {
    mesh,
    painted,
    /** On a narrow window the name takes two lines. */
    write(small: boolean) {
      corner.value.x = small ? 0.4 : 4.2;
      ctx.clearRect(0, 0, 2400, 1600);
      ctx.fillStyle = "#f5e6c8";
      ctx.strokeStyle = "#1d5a63";
      ctx.lineWidth = 0.36 * UNIT;
      ctx.lineJoin = "round";
      ctx.textAlign = "center";
      if (small) {
        letter("Sergius", 10.5, 8.4);
        letter("Aiko", 8, 6.2);
      } else letter("Sergius Aiko", 7.35, 17);
      texture.needsUpdate = true;
    },
  };
}

// ---------- the glass: scan lines, a soft glow and rounded corners, all fading out as you fly in.
// it shows the computer's own picture, the world inside it, or a mix while one fades into the other
const glassShader = `
varying vec2 v;
uniform sampler2D picture, world; uniform float time, effect, inside; uniform vec2 fit;
vec3 at(vec2 p) { return mix(texture2D(picture, (p - .5) * fit + .5).rgb, texture2D(world, p).rgb, inside); }
void main() {
  vec3 raw = at(v);
  vec3 c = vec3(at(v + vec2(.0011, 0)).r, raw.g, at(v - vec2(.0011, 0)).b);
  vec3 blur = (at(v + vec2(.008, 0)) + at(v - vec2(.008, 0)) + at(v + vec2(0, .01)) + at(v - vec2(0, .01))) * .25;
  c = c * .86 + blur * .26;
  c *= .9 + .1 * sin(v.y * 300. * 6.2832);
  c *= 1. + .035 * sin(v.y * 5. - time * 2.2);
  vec2 q = abs(v - .5) * 2.;
  c *= 1. - .42 * pow(max(q.x, q.y), 5.);
  c += smoothstep(.62, 0., distance(v, vec2(.16, 1.02))) * .1;
  float corner = length(max(q - vec2(.93, .9), 0.) / vec2(.07, .1));
  c *= 1. - smoothstep(.9, 1., corner);
  gl_FragColor = vec4(mix(raw, c, effect), 1.);
}`;

/** Where the glass sits in front of the computer. */
export const GLASS = 2.55;
const GLASS_WIDTH = 4.5;
const GLASS_HEIGHT = 3;
/** The part of the glass that fills a window of this shape when the camera is right in front of it. */
export function seenGlass(aspect: number) {
  const height = Math.min(2.72, 4.15 / aspect);
  return { height, across: (height * aspect) / GLASS_WIDTH, down: height / GLASS_HEIGHT };
}

function createComputer(screen: THREE.Texture) {
  const group = new THREE.Group();
  box(group, [6.6, 5.3, 4.4], beige, 0, 3.1, 0, 0.34);
  box(group, [5.7, 0.5, 3.8], shade, 0, 0.25, 0, 0.12);
  box(group, [5.3, 3.75, 0.3], shade, 0, 3.75, 2.14, 0.22);
  box(group, [4.95, 3.4, 0.3], dark, 0, 3.75, 2.2, 0.3);
  for (let i = 0; i < 9; i++) box(group, [0.08, 0.06, 2.6], shade, -2 + i * 0.5, 5.76, -0.3, 0.02);

  const bulge = new THREE.PlaneGeometry(GLASS_WIDTH, GLASS_HEIGHT, 40, 30);
  const p = bulge.attributes.position;
  for (let i = 0; i < p.count; i++)
    p.setZ(i, 0.04 - (p.getX(i) ** 2 * 0.022 + p.getY(i) ** 2 * 0.034));
  const glass = {
    picture: { value: screen },
    fit: { value: new THREE.Vector2(1, 1) }, // how much of the picture the glass shows
    world: { value: null as THREE.Texture | null },
    inside: { value: 0 },
    time: { value: 0 },
    effect: { value: 1 },
  };
  const tube = new THREE.Mesh(
    bulge,
    new THREE.ShaderMaterial({
      uniforms: glass,
      vertexShader:
        // the bulge flattens on the way in, so the last view of the glass matches the first view inside
        "varying vec2 v; uniform float effect; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, position.z * effect, 1.); }",
      fragmentShader: glassShader,
    }),
  );
  tube.position.set(0, 3.75, GLASS);
  const glow = new THREE.PointLight("#8f9bff", 9, 9);
  glow.position.set(0, 3.2, 4.2);
  group.add(tube, glow);

  // disk drive, its light, the badge and two knobs
  box(group, [2.15, 0.5, 0.16], shade, 1.55, 1.2, 2.17, 0.08);
  box(group, [1.85, 0.15, 0.2], dark, 1.55, 1.2, 2.2, 0.05);
  const led = paint("#5a1512", 0.4, { emissive: "#ff3a1a", emissiveIntensity: 0 });
  box(group, [0.16, 0.09, 0.1], led, 2.85, 1.2, 2.2, 0.03);
  ["#f2a541", "#e8613c", "#c9373e", "#57b3a6"].forEach((c, i) =>
    box(group, [1.15, 0.1, 0.06], paint(c), -2.05, 1.38 - i * 0.12, 2.2, 0.02),
  );
  for (const x of [-1.05, -0.45])
    put(group, new THREE.CylinderGeometry(0.19, 0.21, 0.22, 28), dark, x, 1.2, 2.26).rotation.x =
      Math.PI / 2;
  return { group, glass, glow, led };
}

const KEY_TOP = 0.28;
const DIP = 0.08; // how far a key sinks under the pointer
const PRESS = 0.15; // and when it is pressed
type Key = {
  mesh: THREE.Mesh;
  target: THREE.Mesh;
  depth: number;
  /** A quick tap still keeps the key down until this time. */
  until: number;
};

function createKeyboard() {
  const group = new THREE.Group();
  group.position.set(0, 0.22, 4.5);
  group.rotation.x = 0.1;
  box(group, [6, 0.42, 2], beige, 0, 0, 0, 0.14);
  const light = paint("#f3ead3");
  const keys: Key[] = [];
  function key(width: number, material: THREE.Material, x: number, z: number) {
    const mesh = box(group, [width, 0.2, 0.34], material, x, KEY_TOP, z, 0.06);
    // the pointer meets this still box, which also fills the gaps, so a sinking key cannot slip away from it
    const target = new THREE.Mesh(new THREE.BoxGeometry(width + 0.07, 0.2, 0.43));
    target.position.copy(mesh.position);
    target.visible = false;
    group.add(target);
    keys.push({ mesh, target, depth: 0, until: 0 });
  }
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 14; i++) {
      const colour =
        i === 0 ? paint("#57b3a6") : i === 13 ? paint("#e8613c") : i < 2 ? shade : light;
      key(0.33, colour, -2.6 + i * 0.4, -0.66 + row * 0.43);
    }
  key(3.1, shade, 0, 0.63);
  return { group, keys };
}

// ---------- disks
const turn = (x: number, y: number, z: number) =>
  new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const spot = (x: number, y: number, z: number, rotation: THREE.Quaternion) => ({
  position: new THREE.Vector3(x, y, z),
  rotation,
});
const WIDE = [
  spot(4.5, 0.82, 2.5, turn(-0.2, -0.25, 0.03)),
  spot(5.95, 0.82, 1.5, turn(-0.2, -0.1, -0.05)),
  spot(7.2, 0.82, 2.9, turn(-0.2, -0.42, 0.04)),
  spot(-7.1, 0.82, 1.7, turn(-0.2, 0.3, -0.04)),
];
const SMALL = [0.1, -0.06, 0.05, -0.1].map((tilt, i) =>
  spot(-2.64 + i * 1.76, 0.5, 8.2, turn(-1, 0, tilt)),
);
const DRIVE = new THREE.Vector3(1.55, 1.2, 4);
const INSIDE = new THREE.Vector3(1.55, 1.2, 1.72);
const LYING = turn(-Math.PI / 2, 0, 0);

/** The four programs that have a disk on the desk. */
const DISKS = programs.filter((p) => p.id !== "coachbuilding" && p.id !== "projects");

function createDisk({ id, label, color }: (typeof DISKS)[number]) {
  const group = new THREE.Group();
  const body = box(group, [1.55, 1.6, 0.1], paint(color, 0.5), 0, 0, 0, 0.05);
  box(group, [0.78, 0.5, 0.13], paint("#c9c9c4", 0.3, { metalness: 0.6 }), 0.06, -0.54, 0, 0.02);

  const { canvas, ctx } = makeCanvas(256, 160);
  ctx.fillStyle = "#f5e6c8";
  ctx.fillRect(0, 0, 256, 160);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 256, 26);
  ctx.fillStyle = "#2b1a1f";
  ctx.font = `66px ${PIXEL}`;
  ctx.textAlign = "center";
  const [first, ...rest] = label.split(" ");
  ctx.fillText(first, 128, 84);
  ctx.fillText(rest.join(" "), 128, 138);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const sticker = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 0.79), paint("#fff", 0.9, { map }));
  sticker.position.set(0, 0.31, 0.056);
  group.add(sticker);
  return { id, group, parts: [body, sticker], lift: 0 };
}

export function createRoom(view: View, screen: THREE.Texture) {
  const scene = new THREE.Scene();
  const background = (scene.background = NIGHT.clone());

  const daylight = new THREE.HemisphereLight("#fff6e6", "#7a4a38", 1.7);
  const moon = new THREE.PointLight("#6f86ff", 0, 0);
  moon.position.set(0, 7.5, 5.5);
  const lamp = new THREE.DirectionalLight("#ffe9c4", 2.7);
  lamp.position.set(-8, 15, 13);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(2048, 2048);
  lamp.shadow.radius = 6;
  lamp.shadow.normalBias = 0.04;
  Object.assign(lamp.shadow.camera, { left: -14, right: 14, top: 14, bottom: -10, far: 50 });
  scene.add(daylight, moon, lamp);

  const wall = createWall();
  const computer = createComputer(screen);
  const keyboard = createKeyboard();
  scene.add(wall.mesh, computer.group, keyboard.group);
  box(scene, [60, 14, 14], paint("#8a4527", 0.6), 0, -7, 2.4, 0.12);

  const red = paint("#c9373e", 0.35);
  put(scene, new THREE.CylinderGeometry(0.62, 0.55, 1.25, 36), red, -5.1, 0.63, 2.6);
  put(scene, new THREE.TorusGeometry(0.34, 0.1, 14, 30), red, -5.72, 0.66, 2.6);
  const coffee = paint("#3a1d12", 0.3);
  put(scene, new THREE.CylinderGeometry(0.53, 0.53, 0.02, 36), coffee, -5.1, 1.22, 2.6);

  const disks = DISKS.map(createDisk);
  for (const d of disks) scene.add(d.group);
  const targets = [...disks.flatMap((d) => d.parts), ...keyboard.keys.map((k) => k.target)];
  const ray = new THREE.Raycaster();
  let small: boolean | null = null;

  return {
    scene,
    glass: computer.glass,
    resize() {
      if (small === isSmall(view)) return;
      small = isSmall(view);
      wall.write(small);
    },
    /** The disk or the key under a point of the window, if any. */
    at(x: number, y: number, camera: THREE.Camera): { disk?: ProgramId; key?: number } {
      const at = new THREE.Vector2((x / view.width) * 2 - 1, 1 - (y / view.height) * 2);
      ray.setFromCamera(at, camera);
      const hit = ray.intersectObjects(targets, false)[0]?.object;
      const key = keyboard.keys.findIndex((k) => k.target === hit);
      if (key >= 0) return { key };
      return { disk: disks.find((d) => d.parts.some((p) => p === hit))?.id };
    },
    /** Pushes a key down, and tells how it should sound: long keys are lower, and it comes from its own side. */
    press(index: number) {
      const key = keyboard.keys[index];
      key.until = performance.now() + 110;
      const long = index === keyboard.keys.length - 1;
      return { pitch: long ? 0.72 : 1 + ((index * 7) % 5) * 0.02, side: key.mesh.position.x / 3 };
    },
    update(u: number, hovered: ProgramId | null, under: number | null, held: number | null) {
      // it starts at night, then the stripes run in and bring the light with them
      const light = smooth(seg(u, 0.2, 1.15));
      daylight.intensity = 0.16 + (1.7 - 0.16) * light;
      lamp.intensity = 2.7 * light;
      moon.intensity = (1 - light) * 130;
      computer.glow.intensity = 14 - 5 * light;
      background.copy(NIGHT).lerp(DAY, light);
      wall.painted.value = smooth(seg(u, 0.1, 1.5)) * 50;

      disks.forEach((disk, i) => {
        const g = disk.group;
        const home = (small ? SMALL : WIDE)[i];
        const go = i > 0 ? 0 : u < OUT ? seg(u, 1.45, 2.1) : 1 - seg(u, OUT + 1.1, OUT + 1.9);
        const fly = ease(clamp(go / 0.72));
        const insert = ease(clamp((go - 0.74) / 0.26));
        const hop = (from: number) =>
          Math.sin(Math.PI * seg(u, from + i * 0.1, from + 0.4 + i * 0.1));
        const jump = hop(0.62) + hop(DIVE - 0.75);
        disk.lift += ((hovered === disk.id ? 1 : 0) - disk.lift) * 0.18;

        g.position.lerpVectors(home.position, DRIVE, fly);
        g.position.y += Math.sin(fly * Math.PI) * 2.4 + jump * 1.1 + disk.lift * 0.4;
        g.position.z += Math.sin(fly * Math.PI) * 2;
        g.position.lerp(INSIDE, insert);
        g.quaternion.slerpQuaternions(home.rotation, LYING, fly);
        if (fly > 0 && fly < 1) g.rotateX(smooth(fly) * Math.PI * 2);
        if (jump) g.rotateY(jump * 0.5);
      });

      const reading = u < 2.5 && Math.sin(u * 160) > 0;
      computer.led.emissiveIntensity = u > 2.06 && u < OUT + 1.2 ? (reading ? 0.3 : 2) : 0;
      const typing = 0.13 * Math.sin(Math.PI * seg(u, 0.05, 1.4));
      const now = performance.now();
      keyboard.keys.forEach((key, i) => {
        const { position } = key.mesh;
        const wave = Math.max(0, Math.sin(position.x * 1.3 + position.z * 2 - u * 13)) * typing;
        const goal = i === held || now < key.until ? PRESS : i === under ? DIP : 0;
        key.depth += (goal - key.depth) * (goal > key.depth ? 0.6 : 0.25);
        position.y = KEY_TOP - Math.max(wave, key.depth);
      });
    },
  };
}

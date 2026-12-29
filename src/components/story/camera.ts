import * as THREE from "three";
import { seg, smooth } from "@/lib/math";
import { FULL } from "./scenes/cloth";
import { SHELF } from "./scenes/shelf";
import { TOOLBOX } from "./scenes/toolbox";
import { ROAD } from "./scenes/truck";
import { bump, DROP, TOOLS } from "./timeline";

type Point = [number, number, number];
/** At scroll position w the camera stands at the first point and looks at the second. */
type Key = [w: number, from: Point, to: Point];

// `end` is where the cloth ends right now, so the camera can follow the roll
// prettier-ignore
const wideKeys = (end: number): Key[] => [
  [-7, [-6, ROAD + 15, 38], [-2, ROAD + 3, 0]],
  [-5.6, [-12, ROAD + 5, 19], [-4, ROAD + 4.6, 0]],
  [-4.3, [-3, ROAD + 7.4, 27], [0, ROAD + 7.4, 0]],
  [-3.3, [2, ROAD + 7.4, 26], [0, ROAD + 7.4, 0]],
  [-2.4, [-7.6, ROAD + 5.2, 22.5], [-5.4, ROAD + 4.9, 0]],
  [-1.1, [-6.2, ROAD + 4.9, 21.5], [-5.4, ROAD + 4.9, 0]],
  [-0.5, [0, 76, 30], [0, 30, -8]],
  [0, [0, 30, 18], [0, 0, -7]],
  [0.95, [3.6, 3.1, 10], [0, 1.5, -4]],
  [1.7, [-4.4, 3.2, end + 11], [0, 1.2, end]],
  [2.5, [5.2, 4.2, end + 11], [0, 1, end]],
  [3.1, [1.6, 2.4, end + 9.5], [0, 1.1, end]],
  [3.85, [23, 20, -15.4], [0, 1.5, -15.4]],
  [4.3, [13, 9.5, -3.5], [2, -0.5, -17.6]],
  [4.8, [13.5, 9, -5], [2, -1, -18.5]],
  [5.35, [9.5, 5.6, -3], [0, 0.4, -13.4]],
  [6, [8, 4.6, -4], [0, 0.6, -13.4]],
  [6.6, [-3, 7, 15], [-3, 2, -9]],
  [7.5, [-3, 1, 13], [-3, 0, -9]],
  [8.3, [-4.6, 1.2, 10.4], [-4.6, 1.2, -9]],
  [8.8, [-4.6, 1.2, 10], [-4.6, 1.2, -9]],
  [9.35, [-3.6, 0.2, 9.6], [-3.6, 0.2, -9]],
  [10.2, [-3.6, 0.2, 9], [-3.6, 0.2, -9]],
  [10.9, [0, 24, 13], [0, -2, -9]],
  [11.5, [13, 3.2, 8], [-2, -1, -9]],
  [12.1, [-9, 2.4, 5], [0, -0.5, -10]],
  [DROP - 0.03, [0, 2, 3.2], [0, -0.6, -10]],
  [DROP + 0.12, [0, 15, 19], [0, 0, -9]],
  [13.1, [9, 19, 17], [0, 0, -9]],
  [13.8, [-10, 2, 12], [-5, 0.6, -9]],
  [14.4, [-5, 0.3, 8.4], [-5, 0.3, -9]],
  [15.5, [0, 0, 9.4], [0, 0, -9]],
  [16.5, [3, TOOLBOX.y + 2.6, 9], [0, TOOLBOX.y + 0.2, TOOLBOX.z]],
  [15.5 + TOOLS, [0, TOOLBOX.y + 0.2, 8], [0, TOOLBOX.y + 0.2, TOOLBOX.z]],
  [16.5 + TOOLS, [4, SHELF.y + 3.4, 9.4], [0, SHELF.y + 2.7, SHELF.z]],
  [18.9 + TOOLS, [0, SHELF.y + 2.7, 8.6], [0, SHELF.y + 2.7, SHELF.z]],
];
// prettier-ignore
const tallKeys = (end: number): Key[] => [
  [-7, [-4, ROAD + 17, 48], [0, ROAD + 5, 0]],
  [-5.6, [-9, ROAD + 9, 32], [0, ROAD + 7.5, 0]],
  [-4.3, [-2, ROAD + 9, 34], [0, ROAD + 8.5, 0]],
  [-3.3, [2, ROAD + 9, 33], [0, ROAD + 8.5, 0]],
  [-2.4, [-5, ROAD + 8.5, 32], [0, ROAD + 8.5, 0]],
  [-1.1, [-3, ROAD + 8.5, 31], [0, ROAD + 8.5, 0]],
  [-0.5, [0, 76, 30], [0, 30, -8]],
  [0, [0, 30, 18], [0, 0, -7]],
  [0.95, [1.2, 5.4, 12], [0, 1.4, -4]],
  [1.7, [-1, 5.2, end + 15], [0, 1.2, end]],
  [2.5, [1, 6, end + 15], [0, 1, end]],
  [3.1, [0, 4.6, end + 13], [0, 1.1, end]],
  [3.85, [0, 40, 4], [0, 0, -18.5]],
  [4.3, [9, 15, -1], [1, 0, -17.6]],
  [4.8, [9, 15, -2], [1, 0, -18.5]],
  [5.35, [3, 9, 4], [0, 1.5, -13.4]],
  [6, [2, 8, 3], [0, 1.5, -13.4]],
  [6.6, [0, 7, 15], [0, 2, -9]],
  [7.5, [0, 1, 13], [0, 0, -9]],
  [8.3, [0, 1.6, 11], [0, 1.6, -9]],
  [8.8, [0, 1.6, 11], [0, 1.6, -9]],
  [9.35, [0, 0.6, 12], [0, 0.6, -9]],
  [10.2, [0, 0.6, 11.4], [0, 0.6, -9]],
  [10.9, [0, 34, 16], [0, -2, -9]],
  [11.5, [8, 7, 14], [-2, -1, -9]],
  [12.1, [-5, 6, 13], [0, -0.5, -10]],
  [DROP - 0.03, [0, 5, 10], [0, -0.6, -10]],
  [DROP + 0.12, [0, 24, 28], [0, 0, -9]],
  [13.1, [4, 28, 26], [0, 0, -9]],
  [13.8, [0, 2.6, 16], [0, 2.6, -9]],
  [14.4, [0, 2.6, 13], [0, 2.6, -9]],
  [15.5, [0, 2, 11], [0, 2, -9]],
  [16.5, [2, TOOLBOX.y + 7, 11.5], [0, TOOLBOX.y + 4.9, TOOLBOX.z]],
  [15.5 + TOOLS, [0, TOOLBOX.y + 4.9, 10.5], [0, TOOLBOX.y + 4.9, TOOLBOX.z]],
  [16.5 + TOOLS, [2, SHELF.y + 5, 13], [0, SHELF.y + 4.4, SHELF.z]],
  [18.9 + TOOLS, [0, SHELF.y + 4.4, 12.4], [0, SHELF.y + 4.4, SHELF.z]],
];

const next = new THREE.Vector3();
const aim = new THREE.Vector3();

/** Glides between the two nearest keys, with a slight roll of the head. */
export function placeCamera(camera: THREE.Camera, w: number, tall: boolean, clothLength = FULL) {
  const keys = (tall ? tallKeys : wideKeys)(-clothLength);
  let i = 0;
  while (i < keys.length - 2 && w > keys[i + 1][0]) i++;
  const e = smooth(seg(w, keys[i][0], keys[i + 1][0]));
  camera.position.fromArray(keys[i][1]).lerp(next.fromArray(keys[i + 1][1]), e);
  aim.fromArray(keys[i][2]).lerp(next.fromArray(keys[i + 1][2]), e);
  const cloth = Math.sin(w * 1.7) * 0.07 * seg(w, -0.5, 0) * (1 - seg(w, 3, 3.8));
  const music = 0.05 * Math.sin((w - 10.9) * 4) * seg(w, 10.9, 11.2) * (1 - seg(w, 12.9, 13.3));
  camera.up.set(cloth + music, 1, 0);
  camera.lookAt(aim);
}

// Every scene has its own air: [w, colour near the floor, colour near the ceiling]
const AIR = (
  [
    [-1.1, "#f2a541", "#b8323f"],
    [-0.4, "#3b57cc", "#1f2176"],
    [6.2, "#3b57cc", "#1f2176"],
    [6.95, "#1d6a6f", "#0c2438"],
    [10.3, "#1d6a6f", "#0c2438"],
    [10.9, "#3a2270", "#0d0824"],
    [DROP - 0.02, "#2a1552", "#070314"],
    [DROP + 0.02, "#4f86ff", "#2c3bb0"],
    [13.1, "#4f86ff", "#2c3bb0"],
    [13.7, "#3aa79a", "#174e58"],
    [15.5, "#3aa79a", "#174e58"],
    [16.4, "#7f8ef0", "#2b2270"],
    [15.5 + TOOLS, "#7f8ef0", "#2b2270"],
    [16.4 + TOOLS, "#c9573e", "#5c1f4a"],
    [99, "#c9573e", "#5c1f4a"],
  ] as const
).map(([w, low, high]) => ({ w, low: new THREE.Color(low), high: new THREE.Color(high) }));

export function mixAir(w: number, low: THREE.Color, high: THREE.Color) {
  let i = 0;
  while (i < AIR.length - 2 && w > AIR[i + 1].w) i++;
  const e = seg(w, AIR[i].w, AIR[i + 1].w);
  low.lerpColors(AIR[i].low, AIR[i + 1].low, e);
  high.lerpColors(AIR[i].high, AIR[i + 1].high, e);
}

/** Pixels grow for a moment at the cuts in the story, and shrink while there is small text to read. */
export function pixelSize(w: number, phone: boolean) {
  const burst =
    5 * bump(w, -0.7, 0.07) +
    5 * bump(w, 10.5, 0.07) +
    7 * bump(w, DROP + 0.06, 0.06) +
    4 * bump(w, 13.2, 0.07) +
    5 * bump(w, 15.9, 0.07) +
    5 * bump(w, 15.9 + TOOLS, 0.07);
  const text = (w > -4.6 && w < -1) || (w > 7.7 && w < 10.35) || w > 16;
  return (phone ? 2.5 : 3) * (text ? 0.6 : 1) * (1 + Math.round(burst));
}

export const lens = (tall: boolean) => (tall ? 58 : 46);
/** The lens that sees `times` as much as `fov` does. */
export const widen = (fov: number, times: number) =>
  (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * times) * 180) / Math.PI;

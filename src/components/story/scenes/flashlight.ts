import * as THREE from "three";
import { clamp } from "@/lib/math";
import { makeCanvas, portraitCrop } from "@/lib/pixels";
import type { View } from "../timeline";
import { DEPTH, DOT, HEIGHT, WIDTH } from "./portrait";

const W = WIDTH * DOT;
const H = HEIGHT * DOT;
const Z = DEPTH + 0.8; // in the middle of the relief that the points make

// the same slow wave as the points, so the photo stays on top of its pixels
const vertexShader = `
uniform float time; varying vec2 v;
void main() {
  v = uv;
  vec3 at = position;
  at.y += .12 * sin(time * 1.4 + position.x * .6);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.);
}`;

// a round hole with an edge that falls apart into pixels
const fragmentShader = `
varying vec2 v;
uniform sampler2D photo; uniform vec2 centre; uniform float radius, cell;
float b2(vec2 a) { a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
float b4(vec2 a) { return b2(.5 * a) * .25 + b2(a); }
void main() {
  vec2 p = floor(gl_FragCoord.xy / cell);
  float d = distance((p + .5) * cell, centre) / radius;
  if (1. - smoothstep(.74, 1., d) < b4(p) + .03) discard;
  gl_FragColor = vec4(texture2D(photo, v).rgb * mix(vec3(1.1, 1.07, 1.), vec3(.86, .82, .84), d * d), 1.);
}`;

export type Pointer = {
  /** From -0.5 to 0.5, across the window. */
  x: number;
  y: number;
  /** The pointer is on the picture and not on a button. */
  lit: boolean;
};

/** The pointer is a flashlight on the pixel portrait: in its beam you see the photo itself. */
export function createFlashlight(image: HTMLImageElement) {
  const [x, y, w, h] = portraitCrop(image).map(Math.round);
  const { canvas, ctx } = makeCanvas(w, h);
  ctx.drawImage(image, x, y, w, h, 0, 0, w, h);
  const photo = new THREE.CanvasTexture(canvas);
  photo.generateMipmaps = false;
  photo.minFilter = THREE.LinearFilter;

  const uniforms = {
    photo: { value: photo },
    time: { value: 0 },
    centre: { value: new THREE.Vector2() },
    radius: { value: 0 },
    cell: { value: 3 },
  };
  const scene = new THREE.Scene();
  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(W, H, 40, 1),
    new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false }),
  );
  sheet.position.z = Z;
  scene.add(sheet);

  const ray = new THREE.Vector3();
  const beam = { x: 0, y: 0 };
  let open = 0;

  /** The point of the photo below the pointer is on the photo. */
  function hits(pointer: Pointer, camera: THREE.Camera) {
    ray
      .set(pointer.x * 2, -pointer.y * 2, 0.5)
      .unproject(camera)
      .sub(camera.position);
    const far = (Z - camera.position.z) / ray.z;
    const px = camera.position.x + ray.x * far;
    const py = camera.position.y + ray.y * far;
    return Math.abs(px) < W / 2 && Math.abs(py) < H / 2;
  }

  return {
    /** Draws the beam over the finished picture, and tells whether it is on. */
    render(
      renderer: THREE.WebGLRenderer,
      camera: THREE.Camera,
      view: View,
      pointer: Pointer,
      frame: { t: number; dt: number; cell: number; ready: boolean },
    ) {
      const on = frame.ready && pointer.lit && hits(pointer, camera);
      if (open < 0.02) Object.assign(beam, { x: pointer.x, y: pointer.y });
      const quick = 1 - Math.exp(-frame.dt * 18);
      beam.x += (pointer.x - beam.x) * quick;
      beam.y += (pointer.y - beam.y) * quick;
      open += ((on ? 1 : 0) - open) * (1 - Math.exp(-frame.dt * 9));
      if (open < 0.01) return on;

      const ratio = renderer.getPixelRatio();
      uniforms.time.value = frame.t;
      uniforms.cell.value = frame.cell * ratio;
      uniforms.radius.value = open * clamp(view.height * 0.2, 90, 200) * ratio;
      uniforms.centre.value
        .set((beam.x + 0.5) * view.width, (0.5 - beam.y) * view.height)
        .multiplyScalar(ratio);
      renderer.autoClear = false;
      renderer.render(scene, camera);
      renderer.autoClear = true;
      return on;
    },
  };
}

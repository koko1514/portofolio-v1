import * as THREE from "three";
import { seg } from "@/lib/math";
import { dither, portraitCrop } from "@/lib/pixels";

// Scene six: nine thousand pixels find their places.
export const WIDTH = 89;
export const HEIGHT = 105;
export const DOT = 0.13; // the distance between two of them
export const DEPTH = -9; // where the portrait hangs

const vertexShader = `
attribute vec3 start; attribute vec3 tint; attribute float delay;
uniform float progress, time, scale;
varying vec3 colour;
void main() {
  float q = clamp(progress * 1.7 - delay * .7, 0., 1.);
  q = q * q * (3. - 2. * q);
  float turn = (1. - q) * 3.4 + time * .12 * (1. - q), s = sin(turn), c = cos(turn);
  vec3 from = start;
  from.xz = mat2(c, s, -s, c) * from.xz;
  vec3 at = mix(from, position, q);
  at.z += sin(q * 3.1416) * 9. * (delay - .3);
  at.y += .12 * sin(time * 1.4 + position.x * .6) * q;
  vec4 seen = modelViewMatrix * vec4(at, 1.);
  colour = tint;
  gl_Position = projectionMatrix * seen;
  gl_PointSize = max(1., mix(.3, .142, q) * scale / -seen.z);
}`;

export function createPortrait(photo: HTMLImageElement) {
  const ink = ["ink", "brown", "red", "orange", "cream"] as const;
  const pixels = dither(photo, portraitCrop(photo), WIDTH, HEIGHT, [...ink], 1.15)
    .getContext("2d")!
    .getImageData(0, 0, WIDTH, HEIGHT).data;

  const count = WIDTH * HEIGHT;
  const position = new Float32Array(count * 3);
  const start = new Float32Array(count * 3);
  const tint = new Float32Array(count * 3);
  const delay = new Float32Array(count);
  const colour = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const x = i % WIDTH;
    const y = (i / WIDTH) | 0;
    const [r, g, b] = [0, 1, 2].map((c) => pixels[i * 4 + c] / 255);
    const light = r * 0.5 + g * 0.4 + b * 0.1;
    const angle = Math.random() * 6.28;
    const far = 14 + Math.random() ** 2 * 34;
    position.set([(x - WIDTH / 2) * DOT, (HEIGHT / 2 - y) * DOT, light * 1.5], i * 3);
    start.set([Math.cos(angle) * far, -9 + Math.random() * 34, Math.sin(angle) * far], i * 3);
    tint.set(colour.setRGB(r, g, b, THREE.SRGBColorSpace).toArray(), i * 3);
    delay[i] = Math.random() * 0.55 + (y / HEIGHT) * 0.45;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("start", new THREE.BufferAttribute(start, 3));
  geometry.setAttribute("tint", new THREE.BufferAttribute(tint, 3));
  geometry.setAttribute("delay", new THREE.BufferAttribute(delay, 1));

  const uniforms = { progress: { value: 0 }, time: { value: 0 }, scale: { value: 1 } };
  const points = new THREE.Points(
    geometry,
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader: "varying vec3 colour; void main() { gl_FragColor = vec4(colour, 1.); }",
    }),
  );
  points.frustumCulled = false;
  points.position.z = DEPTH;

  return {
    group: points,
    update(w: number, t: number) {
      uniforms.progress.value = seg(w, 13.05, 14.3);
      uniforms.time.value = t;
    },
    /** Keeps a point as large as one pixel of the photo, whatever the lens and resolution. */
    setLens(height: number, fov: number) {
      uniforms.scale.value = (height * 0.5) / Math.tan((fov * Math.PI) / 360);
    },
  };
}

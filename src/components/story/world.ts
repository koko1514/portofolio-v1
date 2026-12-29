import * as THREE from "three";
import type { ProjectSlug } from "@/lib/data";
import type { Speech } from "@/lib/speech";
import { lens, mixAir, placeCamera } from "./camera";
import { createCloth } from "./scenes/cloth";
import { createFlashlight, type Pointer } from "./scenes/flashlight";
import { createPortrait } from "./scenes/portrait";
import { createPosters } from "./scenes/posters";
import { createRecord } from "./scenes/record";
import { createShelf, type Flight } from "./scenes/shelf";
import { createToolbox } from "./scenes/toolbox";
import { createTruck } from "./scenes/truck";
import { bump, DROP, isTall, TOOLS, type View } from "./timeline";

const vertexShader =
  "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }";

// Fills the empty sky, splits the colours a little towards the edges, then keeps 8 steps per channel
// with a 4 by 4 ordered dither. That is what makes the world look like it lives on a floppy disk.
const fragmentShader = `
varying vec2 v;
uniform sampler2D picture; uniform vec2 size; uniform float split, flash, opacity; uniform vec3 low, high;
float b2(vec2 a) { a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
float b4(vec2 a) { return b2(.5 * a) * .25 + b2(a); }
vec3 at(vec2 p) {
  vec4 c = texture2D(picture, p);
  vec3 sky = pow(mix(low, high, smoothstep(.1, 1., p.y)), vec3(1. / 2.2));
  return mix(sky, pow(max(c.rgb, 0.), vec3(1. / 2.2)), c.a);
}
void main() {
  vec2 p = (floor(v * size) + .5) / size, o = (p - .5) * split;
  vec3 c = vec3(at(p + o).r, at(p).g, at(p - o).b);
  c = mix(c, vec3(1., .93, .78), flash);
  gl_FragColor = vec4(floor(c * 7. + b4(floor(v * size)) + .02) / 7., opacity);
}`;

/** The world inside the computer, drawn small and then dithered. */
export function createWorld(
  renderer: THREE.WebGLRenderer,
  view: View,
  images: { dashboard: HTMLImageElement; posters: HTMLImageElement; portrait: HTMLImageElement },
  still: boolean,
  speech: Speech,
) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 160);
  const fog = new THREE.Fog("#3c55c4", 26, 92);
  const sun = new THREE.DirectionalLight("#ffe7b8", 2.2);
  sun.position.set(8, 16, 6);
  scene.fog = fog;
  scene.add(new THREE.HemisphereLight("#ffffff", "#5b4fb0", 2.1), sun);

  const truck = createTruck(images.dashboard);
  const cloth = createCloth();
  const posters = createPosters(images.posters, speech);
  const record = createRecord();
  const portrait = createPortrait(images.portrait);
  const flashlight = createFlashlight(images.portrait);
  const toolbox = createToolbox();
  const shelf = createShelf();
  scene.add(truck.group, cloth.group, posters.group, record.group);
  scene.add(portrait.group, toolbox.group, shelf.group);
  const point = new THREE.Vector2();
  let hovered: ProjectSlug | null = null;
  let tool: string | null = null;
  let flight: Flight | null = null;

  const layer = () =>
    new THREE.WebGLRenderTarget(4, 4, {
      type: THREE.HalfFloatType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
    });
  // one for the window and one for the glass, because for a moment both are drawn in every frame
  const layers = { window: layer(), glass: layer() };
  const uniforms = {
    picture: { value: layers.window.texture },
    size: { value: new THREE.Vector2(4, 4) },
    split: { value: 0 },
    flash: { value: 0 },
    opacity: { value: 1 },
    low: { value: new THREE.Color() },
    high: { value: new THREE.Color() },
  };
  const post = new THREE.Scene();
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  post.add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    ),
  );

  return {
    camera,
    /** How far the colours split. Fast scrolling splits them more. */
    setSplit: (v: number) => void (uniforms.split.value = v),
    daysAt: cloth.daysAt,
    speak: posters.speak,

    update(w: number, t: number) {
      const tall = isTall(view);
      mixAir(w, uniforms.low.value, uniforms.high.value);
      fog.color.copy(uniforms.low.value).lerp(uniforms.high.value, 0.25);
      uniforms.flash.value = still ? 0 : 0.95 * bump(w, DROP, 0.045);

      truck.group.visible = w < -0.4;
      cloth.group.visible = w > -0.9 && w < 7;
      posters.group.visible = w > 6.2 && w < 10.8;
      record.group.visible = w > 10.4 && w < 13.5;
      portrait.group.visible = w > 12.9 && w < 16.2;
      toolbox.group.visible = w > 15.7 && w < 16.3 + TOOLS;
      shelf.group.visible = w > 15.7 + TOOLS;
      if (truck.group.visible) truck.update(w, still ? 0 : t, tall);
      if (cloth.group.visible) cloth.update(w, t);
      if (posters.group.visible) posters.update(w, t, tall);
      if (record.group.visible) record.update(w, t);
      if (portrait.group.visible) portrait.update(w, still ? 0 : t);
      if (toolbox.group.visible)
        toolbox.update(w, still ? 0 : t, tall, view.width / view.height, tool);
      if (shelf.group.visible) shelf.update(w - TOOLS, still ? 0 : t, tall, hovered);
      placeCamera(camera, w, tall, cloth.group.visible ? cloth.lengthAt(w) : undefined);
      if (flight && shelf.group.visible)
        shelf.fly(flight, camera, lens(tall), view.width / view.height);
    },

    /** The project whose disk is at a point of the window, from -0.5 to 0.5. It is lifted off the shelf. */
    pick(x: number, y: number) {
      camera.updateMatrixWorld();
      hovered = shelf.at(point.set(x * 2, -y * 2), camera) ?? null;
      return hovered;
    },
    /** The same for the tool at that point. It comes forward. */
    pickTool(x: number, y: number) {
      camera.updateMatrixWorld();
      tool = toolbox.at(point.set(x * 2, -y * 2), camera) ?? null;
      return tool;
    },
    unpick: () => void (hovered = tool = null),
    setFlight: (f: Flight | null) => void (flight = f),

    /** After `render`: the pointer lights up the photo behind the pixels of the portrait. */
    light(w: number, t: number, dt: number, cell: number, pointer: Pointer) {
      if (!portrait.group.visible) return false;
      const ready = w > 14.25 && w < 15.4;
      return flashlight.render(renderer, camera, view, pointer, { t, dt, cell, ready });
    },

    render(
      target: THREE.WebGLRenderTarget | null,
      width: number,
      height: number,
      fov = lens(isTall(view)),
      aspect = width / height,
      opacity = 1,
    ) {
      const small = target ? layers.glass : layers.window;
      if (small.width !== width || small.height !== height) small.setSize(width, height);
      uniforms.size.value.set(width, height);
      uniforms.picture.value = small.texture;
      uniforms.opacity.value = opacity;
      portrait.setLens(height, fov);
      camera.fov = fov;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setRenderTarget(small);
      renderer.setClearColor(0, 0);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(target);
      renderer.autoClear = opacity === 1; // otherwise it lies over what is already there
      renderer.render(post, flat);
      renderer.autoClear = true;
      renderer.setRenderTarget(null);
    },
  };
}

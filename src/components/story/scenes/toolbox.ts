import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { toolGroups } from "@/lib/data";
import { PIXEL } from "@/lib/fonts";
import { LOGOS } from "@/lib/logos";
import { clamp, lerp, seg, smooth } from "@/lib/math";
import { makeCanvas } from "@/lib/pixels";

// Between the portrait and the shelf: a toolbox opens, and everything I work with comes out.

/** Where the toolbox hangs. */
export const TOOLBOX = { y: -40, z: -9 };
const STEP = 2.45; // from one tile to the next
const FLOOR = -5;
const names = toolGroups.flatMap((group) => group.tools.map((tool) => tool.name));

function face(name: string) {
  const { color, path } = LOGOS[name];
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = ctx.fillStyle = "#f7e8c6";
  ctx.lineWidth = 14;
  ctx.strokeRect(0, 0, 256, 256);
  ctx.save();
  ctx.translate(76, 24);
  ctx.scale(4.35, 4.35);
  ctx.fill(new Path2D(path));
  ctx.restore();
  ctx.textAlign = "center";
  const lines = name.split(" ");
  lines.forEach((line, i) => {
    const most = lines.length === 1 ? 66 : 56;
    ctx.font = `${most}px ${PIXEL}`;
    const size = Math.min(most, (most * 230) / ctx.measureText(line).width);
    ctx.font = `${size}px ${PIXEL}`;
    ctx.fillText(line, 128, lines.length === 1 ? 210 : 182 + i * 46);
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function createToolbox() {
  const group = new THREE.Group();
  const flat = (color: string) => new THREE.MeshLambertMaterial({ color });
  const [ink, orange, red, cream] = ["#1b1440", "#f5a83c", "#d8402f", "#f7e8c6"].map(flat);
  const box = (
    parent: THREE.Object3D,
    [w, h, d]: [number, number, number],
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
  };

  // it stands on a plank like the ones of the shelf below
  box(group, [12, 0.3, 3.4], ink, 0, FLOOR - 0.15, 0);
  box(group, [12, 0.3, 0.1], orange, 0, FLOOR - 0.15, 1.72);
  const DEEP = 2.4;
  for (const z of [-1, 1]) box(group, [6.4, 1.5, 0.2], orange, 0, FLOOR + 0.75, z * 1.1);
  for (const x of [-1, 1]) box(group, [0.2, 1.5, DEEP], orange, x * 3.1, FLOOR + 0.75, 0);
  box(group, [6, 0.1, 2], ink, 0, FLOOR + 0.9, 0);
  box(group, [6.5, 0.16, 0.1], ink, 0, FLOOR + 0.2, 1.22);
  const lid = new THREE.Group();
  lid.position.set(0, FLOOR + 1.5, -DEEP / 2);
  box(lid, [6.4, 0.7, DEEP], red, 0, 0.35, DEEP / 2);
  box(lid, [6.5, 0.14, DEEP + 0.1], ink, 0, 0.07, DEEP / 2);
  for (const x of [-1, 1]) box(lid, [0.3, 0.5, 0.4], ink, x, 0.95, DEEP / 2);
  box(lid, [2.3, 0.28, 0.4], cream, 0, 1.3, DEEP / 2);
  box(lid, [0.9, 0.6, 0.16], cream, 0, 0.05, DEEP + 0.06);
  group.add(lid);

  const body = new RoundedBoxGeometry(2.1, 2.1, 0.5, 3, 0.08);
  const front = new THREE.PlaneGeometry(1.98, 1.98);
  const tiles = names.map((name) => {
    const tile = new THREE.Group();
    const block = new THREE.Mesh(body, flat(LOGOS[name].color));
    const picture = new THREE.Mesh(front, new THREE.MeshBasicMaterial({ map: face(name) }));
    picture.position.z = 0.256;
    tile.add(block, picture);
    group.add(tile);
    return { name, tile, parts: [block, picture] as THREE.Object3D[], lift: 0 };
  });
  const targets = tiles.flatMap((t) => t.parts);
  const ray = new THREE.Raycaster();

  return {
    group,
    /** The tool under a point of the window, in units from -1 to 1. */
    at(point: THREE.Vector2, camera: THREE.Camera) {
      ray.setFromCamera(point, camera);
      const hit = ray.intersectObjects(targets, false)[0]?.object;
      return tiles.find((t) => t.parts.some((p) => p === hit))?.name;
    },
    update(w: number, t: number, tall: boolean, aspect: number, hovered: string | null) {
      // on a wide window the words are on the left, so everything else stands on the right
      const size = tall ? 1 : clamp(aspect / 1.6, 0.75, 1);
      group.scale.setScalar(size);
      group.position.set(tall ? 0 : 7.2 * aspect - 6.7 * size, TOOLBOX.y, TOOLBOX.z);
      lid.rotation.x = -1.95 * smooth(seg(w, 16.05, 16.55));

      const columns = tall ? 4 : 5;
      const rows = Math.ceil(tiles.length / columns);
      tiles.forEach((d, i) => {
        const row = Math.floor(i / columns);
        const inRow = Math.min(columns, tiles.length - row * columns);
        const out = smooth(seg(w, 16.4 + i * 0.045, 16.85 + i * 0.045));
        d.lift += ((hovered === d.name ? 1 : 0) - d.lift) * 0.2;
        const x = ((i % columns) - (inRow - 1) / 2) * STEP;
        const y = (rows - 1 - row) * STEP - 0.75;
        d.tile.scale.setScalar(lerp(0.2, 1, out));
        d.tile.position.set(
          x * out,
          lerp(FLOOR + 1.1, y + Math.sin(t * 1.1 + i) * 0.05, out) + d.lift * 0.15,
          Math.sin(out * Math.PI) * 3 + d.lift * 1.3,
        );
        d.tile.rotation.set(
          d.lift * -0.12,
          (1 - out) * Math.PI * 2 + Math.sin(t * 0.7 + i) * 0.06 + d.lift * 0.22,
          d.lift * -0.07,
        );
      });
    },
  };
}

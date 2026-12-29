import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { PIXEL } from "@/lib/fonts";
import { makeCanvas } from "@/lib/pixels";

const LABEL = 232; // how wide the words on the sticker may be

/** A floppy disk with a name on its sticker, 1.55 wide and 1.6 high. */
export function createDiskModel(label: string, color: string) {
  const group = new THREE.Group();
  const part = (w: number, h: number, d: number, radius: number, material: THREE.Material) => {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, radius), material);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const body = part(
    1.55,
    1.6,
    0.1,
    0.045,
    new THREE.MeshStandardMaterial({ color, roughness: 0.5 }),
  );
  const slide = new THREE.MeshStandardMaterial({
    color: "#c9c9c4",
    roughness: 0.3,
    metalness: 0.6,
  });
  part(0.78, 0.5, 0.13, 0.02, slide).position.set(0.06, -0.54, 0);

  const { canvas, ctx } = makeCanvas(256, 160);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  /** Puts a name on the sticker. */
  function write(name: string) {
    ctx.fillStyle = "#f5e6c8";
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 256, 26);
    ctx.fillStyle = "#2b1a1f";
    ctx.textAlign = "center";
    const lines = name.split(" ");
    lines.forEach((line, i) => {
      ctx.font = `66px ${PIXEL}`;
      const size = Math.min(66, (66 * LABEL) / ctx.measureText(line).width);
      ctx.font = `${size}px ${PIXEL}`;
      ctx.fillText(line, 128, lines.length === 1 ? 112 : 84 + i * 54);
    });
    map.needsUpdate = true;
  }
  write(label);
  const sticker = new THREE.Mesh(
    new THREE.PlaneGeometry(1.26, 0.79),
    new THREE.MeshStandardMaterial({ map, roughness: 0.9 }),
  );
  sticker.position.set(0, 0.31, 0.056);
  sticker.castShadow = sticker.receiveShadow = true;
  group.add(sticker);
  return { group, write, parts: [body, sticker] as THREE.Object3D[] };
}

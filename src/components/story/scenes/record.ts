import * as THREE from "three";
import { BPM, deck } from "@/lib/deck";
import { PIXEL } from "@/lib/fonts";
import { seg, smooth } from "@/lib/math";
import { STRIPES } from "@/lib/palette";
import { makeCanvas } from "@/lib/pixels";
import { DROP } from "../timeline";

// Scene five: a record the size of a stage. Scrolling opens the filter, and the beat lands at DROP.
const BARS = 96;
const RAYS = 64;

function label() {
  const { canvas, ctx } = makeCanvas(1024, 1024);
  ctx.fillStyle = "#1b1440";
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.translate(512, 512);
  ctx.lineWidth = 3;
  for (let r = 170; r < 508; r += 13) {
    ctx.strokeStyle = r % 3 ? "#43379a" : "#2f2670";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(150,135,255,.4)";
  for (const a of [0.3, 3.44]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 505, a - 0.16, a + 0.16);
    ctx.fill();
  }
  STRIPES.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(0, 0, 160 - i * 18, 0, 7);
    ctx.fill();
  });
  ctx.fillStyle = "#1b1440";
  ctx.font = `92px ${PIXEL}`;
  ctx.textAlign = "center";
  ctx.fillText("Aiko", 0, -18);
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, 7);
  ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function createRecord() {
  const group = new THREE.Group();
  group.position.set(0, -2, -9);

  const edge = new THREE.MeshLambertMaterial({ color: "#2f2670" });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(13, 13, 0.5, 64), [
    edge,
    new THREE.MeshLambertMaterial({ map: label() }),
    edge,
  ]);

  const bars = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.82, 1, 0.82),
    new THREE.MeshLambertMaterial(),
    BARS,
  );
  for (let i = 0; i < BARS; i++) bars.setColorAt(i, new THREE.Color(STRIPES[((i / 2) | 0) % 4]));
  const rays = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.9, 0.3, 1),
    new THREE.MeshBasicMaterial(),
    RAYS,
  );
  const colours = [...STRIPES, "#3aa79a", "#f09aa6"];
  for (let i = 0; i < RAYS; i++) rays.setColorAt(i, new THREE.Color(colours[i % 6]));
  bars.frustumCulled = rays.frustumCulled = false;

  const arm = new THREE.Group();
  arm.position.set(15.5, 0, -9);
  arm.rotation.y = -0.62;
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.7, 2.4, 20),
    new THREE.MeshLambertMaterial({ color: "#f5e6c8" }),
  );
  const tube = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.45, 14),
    new THREE.MeshLambertMaterial({ color: "#f4f0ff" }),
  );
  const needle = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.8, 2),
    new THREE.MeshLambertMaterial({ color: "#e8613c" }),
  );
  tube.position.set(0, 1.5, 7);
  needle.position.set(0, 1, 14);
  arm.add(base, tube, needle);
  group.add(disc, bars, rays, arm);

  const o = new THREE.Object3D();

  /** Height of a bar: from the music when it plays, from two waves when it does not. */
  function loudness(i: number, t: number) {
    if (!deck.playing) return 0.35 + 0.3 * Math.sin(i * 0.9 + t * 3) * Math.sin(i * 0.31 - t * 2);
    const mirrored = Math.abs((((i / BARS) * 2) % 1) - 0.5) * 2;
    return (deck.levels[2 + ((mirrored * 110) | 0)] / 255) ** 2;
  }

  return {
    group,
    update(w: number, t: number) {
      const rise = smooth(seg(w, 10.45, 11));
      const build = seg(w, 11, DROP);
      const drop = seg(w, DROP, DROP + 0.5);
      const leave = seg(w, 13.05, 13.45);
      group.position.y = -2 - (1 - rise) * 40 - leave * leave * 50;
      disc.rotation.y = -(deck.playing ? deck.angle : 0) - w * 2.6 - t * 0.35;
      const beat = (1 - (deck.playing ? deck.phase : ((t * BPM) / 60) % 1)) ** 2;
      const force = 1 + build * 3.5 + (drop > 0 ? 9 * (1 - drop * 0.25) : 0);

      for (let i = 0; i < BARS; i++) {
        const a = (i / BARS) * Math.PI * 2;
        const height = 0.3 + loudness(i, t) * force * (0.65 + beat * 0.5);
        o.position.set(Math.cos(a) * 15.4, height / 2 - 0.3, Math.sin(a) * 15.4);
        o.rotation.set(0, -a, 0);
        o.scale.set(1, height, 1);
        o.updateMatrix();
        bars.setMatrixAt(i, o.matrix);
      }
      bars.instanceMatrix.needsUpdate = true;

      rays.visible = drop > 0;
      if (!drop) return;
      for (let i = 0; i < RAYS; i++) {
        const a = (i / RAYS) * Math.PI * 2 + w * 0.25;
        const q = ((i * 37) % 64) / 64;
        const far = 17 + ((drop * 1.3 + q + t * 0.22) % 1) * 50;
        const y = 1.5 + Math.sin(i * 5.1) * 3.5 + drop * (far - 17) * 0.32;
        o.position.set(Math.cos(a) * far, y, Math.sin(a) * far);
        o.rotation.set(0, Math.PI / 2 - a, 0);
        o.scale.set(1, 1, (5 + q * 14) * Math.min(1, drop * 4));
        o.updateMatrix();
        rays.setMatrixAt(i, o.matrix);
      }
      rays.instanceMatrix.needsUpdate = true;
    },
  };
}

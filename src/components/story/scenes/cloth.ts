import * as THREE from "three";
import { PIXEL } from "@/lib/fonts";
import { clamp, lerp, seg, smooth } from "@/lib/math";
import { STRIPES } from "@/lib/palette";
import { makeCanvas } from "@/lib/pixels";
import { createScissors } from "./scissors";

// Scene one to three: an order is a roll of cloth. One day of waiting is DAY units long.
const DAY = 2.4;
const ACTUAL = 12.8;
const SIMULATED = 7.1;
export const FULL = ACTUAL * DAY;
export const CUT = SIMULATED * DAY;

// the roll: how thick it is when full, how thick when one last turn is left, and in how many steps that turn opens
const THICK = 2.3;
const THIN = 0.52;
const SIDES = 180;
const LAST_TURN = 2 * Math.PI * THIN;

function canvasTexture(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** The printed cloth: four stripes, a weave, and a line for every day. */
function printedCloth() {
  const { canvas, ctx } = makeCanvas(512, 2048);
  STRIPES.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(i * 128, 0, 128, 2048);
  });
  ctx.fillStyle = "rgba(27,20,64,.13)";
  for (let y = 0; y < 2048; y += 8)
    for (let x = ((y / 8) % 2) * 8; x < 512; x += 16) ctx.fillRect(x, y, 8, 4);
  ctx.fillStyle = "#1b1440";
  ctx.textAlign = "center";
  ctx.font = `150px ${PIXEL}`;
  for (let day = 1; day < 13; day++) {
    const y = 2048 - day * 160;
    ctx.fillRect(0, y - 3, 512, 6);
    ctx.fillText(String(day), 448, y + 122);
  }
  const texture = canvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}

function rolledCloth() {
  const { canvas, ctx } = makeCanvas(256, 64);
  STRIPES.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(i * 64, 0, 64, 64);
    ctx.fillStyle = "rgba(27,20,64,.28)";
    ctx.fillRect(i * 64, 0, 64, 5);
    ctx.fillRect(i * 64, 32, 64, 3);
  });
  const texture = canvasTexture(canvas);
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/** The end of a roll, with its layers. */
function rollEnd() {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#8d84c0";
  ctx.lineWidth = 4;
  for (let r = 14; r < 64; r += 10) {
    ctx.beginPath();
    ctx.arc(64, 64, r, 0, 7);
    ctx.stroke();
  }
  ctx.fillStyle = "#1b1440";
  ctx.beginPath();
  ctx.arc(64, 64, 11, 0, 7);
  ctx.fill();
  return canvasTexture(canvas);
}

/** 130 rolls standing in the deep, always in the same places. */
function warehouse(end: THREE.Texture) {
  const COUNT = 130;
  const colours = [...STRIPES, "#3aa79a", "#f09aa6", "#5a6fe0", "#3a3f9e"];
  const side = new THREE.MeshLambertMaterial();
  const mesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(1, 1, 60, 22),
    [side, new THREE.MeshLambertMaterial({ map: end }), side],
    COUNT,
  );
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const o = new THREE.Object3D();
  for (let i = 0; i < COUNT; i++) {
    const left = i % 5 < 3;
    const r = 1.1 + random() * 1.5;
    const x = left ? -(7.5 + random() * 30) : 7 + random() * 30;
    const top = left ? -9 + random() * 17 - (x > -11 ? 5 : 0) : -20 + random() * 11;
    o.position.set(x, top - 30, 18 - random() * 88);
    o.scale.set(r, 1, r);
    o.rotation.y = random() * 6;
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    mesh.setColorAt(i, new THREE.Color(colours[(random() * 8) | 0]));
  }
  mesh.frustumCulled = false;
  return mesh;
}

export function createCloth() {
  const group = new THREE.Group();

  // eight strips: four stripes, each in the part that stays and the part that is cut off
  const fabric = new THREE.MeshLambertMaterial({ map: printedCloth(), side: THREE.DoubleSide });
  const strips = (
    [
      [0, CUT, 56],
      [CUT, FULL, 46],
    ] as const
  ).flatMap(([from, to, steps]) =>
    STRIPES.map((_, stripe) => {
      const geometry = new THREE.PlaneGeometry(1, 1, 1, steps);
      const uv = geometry.attributes.uv;
      for (let j = 0; j <= steps; j++)
        for (let e = 0; e < 2; e++)
          uv.setXY(j * 2 + e, (stripe + e) / 4, lerp(from, to, j / steps) / FULL);
      const mesh = new THREE.Mesh(geometry, fabric);
      mesh.frustumCulled = false;
      group.add(mesh);
      return { mesh, geometry, stripe, from, to, steps, tail: from > 0 };
    }),
  );

  const end = rollEnd();
  const roll = new THREE.Group();
  const tubeGeometry = new THREE.CylinderGeometry(1, 1, 6, SIDES, 1, true);
  const p = tubeGeometry.attributes.position;
  const uv = tubeGeometry.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 - p.getY(i) / 6, uv.getX(i) * 3);
  const tube = new THREE.Mesh(tubeGeometry, new THREE.MeshLambertMaterial({ map: rolledCloth() }));
  tube.rotation.z = Math.PI / 2;
  roll.add(tube);
  const caps = [-1, 1].map((e) => {
    const cap = new THREE.Mesh(
      new THREE.CircleGeometry(1, 30),
      new THREE.MeshLambertMaterial({
        map: end,
        color: e > 0 ? "#f5e6c8" : "#f2a541",
        side: THREE.DoubleSide,
      }),
    );
    cap.position.x = e * 3.001;
    cap.rotation.y = (e * Math.PI) / 2;
    roll.add(cap);
    return cap;
  });
  // the cardboard tube in the middle
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(THIN - 0.02, THIN - 0.02, 7, 24),
    new THREE.MeshLambertMaterial({ color: "#a8643c" }),
  );
  core.rotation.z = Math.PI / 2;

  const dashes = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const dash = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.08, 0.22),
      new THREE.MeshBasicMaterial({ color: "#1b1440" }),
    );
    dash.position.set(-3.2 + i * 0.8, 0.1, -CUT);
    dashes.add(dash);
  }

  const scissors = createScissors();
  group.add(roll, core, dashes, scissors.group, warehouse(end));

  function bend(length: number, w: number, t: number) {
    const settled = smooth(seg(w, 2.95, 3.6)); // the free end starts to move once the tube is gone
    for (const s of strips) {
      const position = s.geometry.attributes.position;
      // the tail falls stripe by stripe, the part that stays sags a little at the cut
      const fall = s.tail ? seg(w, 4.42 + (3 - s.stripe) * 0.07, 5.75) : 0;
      const sag = s.tail ? 0 : smooth(seg(w, 4.6, 5.2));
      s.mesh.visible = fall < 1 && s.from < length;
      for (let j = 0; j <= s.steps; j++) {
        const at = Math.min(length, lerp(s.from, s.to, j / s.steps));
        const past = at - CUT;
        const loose = Math.min(1, (length - at) / 5 + 0.35 * settled) * Math.min(1, at / 4);
        let x = s.stripe * 1.5 - 3;
        let y = 0.34 * Math.sin(at * 0.5 - t * 0.9) * loose;
        let z = -at;
        let twist = 0;
        if (fall) {
          y -= fall ** 2 * 58 * (0.8 + s.stripe * 0.14);
          y += fall * 5 * Math.sin(past * 0.42 + fall * 7 + s.stripe);
          x += fall * (s.stripe - 1.5) * 5 + Math.sin(past * 0.3 + fall * 5) * fall * 2;
          z -= fall * (4 + s.stripe * 2);
          twist = Math.sin(fall * 8 + past * 0.4) * fall * 1.1;
        }
        if (sag && past > -5) y -= ((past + 5) / 5) ** 2 * 1.1 * sag;
        position.setXYZ(j * 2, x, y, z);
        position.setXYZ(j * 2 + 1, x + 1.5, y + twist, z);
      }
      position.needsUpdate = true;
      s.geometry.computeVertexNormals();
    }
  }

  /** How far the cloth has rolled out. The camera follows it. */
  const lengthAt = (w: number) => Math.max(0.3, FULL * smooth(seg(w, 0.75, 2.95)));

  return {
    group,
    lengthAt,
    /** The number on the meter. */
    daysAt: (w: number) =>
      w < 3.2
        ? ACTUAL * smooth(seg(w, 0.75, 2.95))
        : lerp(ACTUAL, SIMULATED, smooth(seg(w, 4.45, 5.05))),
    update(w: number, t: number) {
      group.position.y = -95 * seg(w, 6.05, 6.95) ** 2;
      const length = lengthAt(w);
      bend(length, w, t);

      // the last turn lies flat on the tube, so the roll no longer gets thinner there
      const left = FULL - length;
      const r = lerp(THIN, THICK, Math.max(0, left - LAST_TURN) / (FULL - LAST_TURN));
      // how far the roll still has to turn. without slipping, that is also how much cloth is wound around it,
      // so in the last turn the cloth peels off the tube until its edge is reached
      const wound =
        Math.min(left, LAST_TURN) / THIN +
        ((FULL - LAST_TURN) / (THICK - THIN)) * Math.log(r / THIN);
      roll.position.set(0, r - 0.05, -length);
      roll.scale.set(1, r, r);
      roll.rotation.x = wound + Math.PI / 2;
      tubeGeometry.setDrawRange(0, Math.ceil(Math.min(1, wound / (2 * Math.PI)) * SIDES) * 6);
      for (const cap of caps) cap.visible = wound > 2 * Math.PI;

      const off = seg(w, 2.95, 3.5) ** 2;
      core.position.copy(roll.position);
      core.position.y -= off * 26;
      core.position.z -= off * 7;
      core.visible = off < 1;

      dashes.visible = w > 3.35 && w < 4.46;
      dashes.scale.x = clamp((w - 3.35) / 0.3);
      scissors.update(w, -CUT);
    },
  };
}

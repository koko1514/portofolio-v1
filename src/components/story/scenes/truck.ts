import * as THREE from "three";
import { PIXEL } from "@/lib/fonts";
import { ease, lerp, seg, smooth } from "@/lib/math";
import { STRIPES } from "@/lib/palette";
import { makeCanvas } from "@/lib/pixels";
import { bump } from "../timeline";

// The first scene, high above the others: five modules of the ERP become the body of a truck.

/** How high the road hangs. */
export const ROAD = 100;

// the body of the truck: length, height and depth, and the middle of its floor
const LONG = 10.4;
const HIGH = 4.9;
const DEEP = 4.4;
const MIDDLE = -1.9;
const FLOOR = 2;

const flat = (color: string) => new THREE.MeshLambertMaterial({ color });
const ink = flat("#1b1440");

function box(
  parent: THREE.Object3D,
  size: [number, number, number],
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

type Panel = {
  name: string;
  color: string;
  size: [number, number];
  at: [number, number, number];
  turn: [number, number, number];
};
const PANELS: Panel[] = [
  {
    name: "Purchasing",
    color: "#e8613c",
    size: [LONG, DEEP],
    at: [MIDDLE, FLOOR, 0],
    turn: [-Math.PI / 2, 0, 0],
  },
  {
    name: "Inventory",
    color: "#f09aa6",
    size: [DEEP, HIGH],
    at: [MIDDLE - LONG / 2, FLOOR + HIGH / 2, 0],
    turn: [0, -Math.PI / 2, 0],
  },
  {
    name: "Sales",
    color: "#f7e8c6",
    size: [LONG, HIGH],
    at: [MIDDLE, FLOOR + HIGH / 2, -DEEP / 2],
    turn: [0, 0, 0],
  },
  {
    name: "Production",
    color: "#7d93f2",
    size: [DEEP, HIGH],
    at: [MIDDLE + LONG / 2, FLOOR + HIGH / 2, 0],
    turn: [0, Math.PI / 2, 0],
  },
  {
    name: "Accounting",
    color: "#f5e6c8",
    size: [LONG, DEEP],
    at: [MIDDLE, FLOOR + HIGH, 0],
    turn: [-Math.PI / 2, 0, 0],
  },
];
/** The size of a panel while its name can be read. */
const TILE = [4.5, 2];

function namePlate(name: string, color: string) {
  const { canvas, ctx } = makeCanvas(270, 120);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 270, 120);
  ctx.strokeStyle = ctx.fillStyle = "#1b1440";
  ctx.lineWidth = 12;
  ctx.strokeRect(0, 0, 270, 120);
  ctx.font = `56px ${PIXEL}`;
  ctx.textAlign = "center";
  ctx.fillText(name, 135, 79);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map });
}

export function createTruck(dashboard: HTMLImageElement) {
  const group = new THREE.Group();
  group.position.y = ROAD;
  const truck = new THREE.Group();
  group.add(truck);

  STRIPES.forEach((c, i) => box(group, [260, 0.3, 2.6], flat(c), 0, -0.15, (i - 1.5) * 2.6));

  // the bare truck: frame, cab and wheels
  const teal = flat("#3aa79a");
  const cream = flat("#f7e8c6");
  box(truck, [14.6, 0.5, 2.6], ink, -0.4, 1.55, 0);
  box(truck, [3, 2.2, DEEP], teal, 5.6, 2.9, 0);
  box(truck, [2.5, 1.9, DEEP - 0.3], teal, 5.35, 4.9, 0);
  box(truck, [1.6, 1.2, DEEP], ink, 5.4, 4.8, 0);
  box(truck, [0.2, 1.3, DEEP - 0.8], ink, 6.6, 4.85, 0);
  box(truck, [3.1, 0.3, DEEP + 0.06], cream, 5.6, 3, 0);
  box(truck, [0.5, 0.6, DEEP + 0.2], cream, 7.15, 1.6, 0);
  for (const z of [-1.5, 1.5]) box(truck, [0.2, 0.5, 0.7], flat("#f5a83c"), 7.1, 2.5, z);
  const tyre = new THREE.CylinderGeometry(1.05, 1.05, 0.9, 20);
  const hub = new THREE.BoxGeometry(0.9, 0.94, 0.35);
  const wheels = [5.4, -3.6, -6].flatMap((x) =>
    [-1.8, 1.8].map((z) => {
      const wheel = new THREE.Group();
      wheel.add(new THREE.Mesh(tyre, ink), new THREE.Mesh(hub, cream));
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, 1.05, z);
      truck.add(wheel);
      return wheel;
    }),
  );

  const panels = PANELS.map((p, i) => {
    const plate = namePlate(p.name, p.color);
    const mesh = box(truck, [p.size[0], p.size[1], 0.24], plate, 0, 0, 0);
    return {
      mesh,
      home: new THREE.Vector3(...p.at),
      turned: new THREE.Quaternion().setFromEuler(new THREE.Euler(...p.turn)),
      tile: [TILE[0] / p.size[0], TILE[1] / p.size[1]],
      i,
    };
  });

  // the last wall carries the dashboard
  const picture = new THREE.Texture(dashboard);
  picture.colorSpace = THREE.SRGBColorSpace;
  picture.anisotropy = 8;
  picture.needsUpdate = true;
  const screen = new THREE.MeshBasicMaterial({ map: picture });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(LONG, HIGH, 0.24), [
    ink,
    ink,
    ink,
    ink,
    screen,
    ink,
  ]);
  truck.add(wall);

  const from = new THREE.Vector3();
  const waiting = new THREE.Vector3();
  const facing = new THREE.Quaternion();
  const spin = new THREE.Quaternion();
  const euler = new THREE.Euler();

  return {
    group,
    update(w: number, t: number, tall: boolean) {
      const arrive = 1 - (1 - seg(w, -7, -5.5)) ** 3;
      const leave = seg(w, -1.05, -0.35) ** 2;
      truck.position.x = lerp(-34, 0, arrive) + leave * 90;
      for (const wheel of wheels) wheel.rotation.y = -truck.position.x / 1.05;

      let knock = 0;
      for (const { mesh, home, turned, tile, i } of panels) {
        const come = smooth(seg(w, -5.1 + i * 0.09, -4.45 + i * 0.09));
        const start = -3.35 + i * 0.1;
        const click = ease(seg(w, start, start + 0.42));
        knock += bump(w, start + 0.42, 0.045);
        const side = i - 2;
        // on a phone the names hang two by two, on a wide screen in a row
        if (tall) waiting.set(i === 4 ? 0 : i % 2 ? 2.5 : -2.5, 13.6 - Math.floor(i / 2) * 2.4, 1);
        else waiting.set(side * 5, 8.4 + Math.sin(t * 1.2 + i) * 0.16, 1);
        from.set(waiting.x + side * 14, waiting.y + 22, -26);
        mesh.position.copy(from).lerp(waiting, come).lerp(home, click);
        mesh.position.z += Math.sin(click * Math.PI) * 5;
        facing.setFromEuler(euler.set((1 - come) * 4, (1 - come) * (3 + i), 0));
        mesh.quaternion.copy(facing).slerp(spin.copy(turned), click);
        mesh.scale.set(lerp(tile[0], 1, click), lerp(tile[1], 1, click), 1);
        mesh.visible = come > 0;
      }

      const close = ease(seg(w, -2.85, -2.35));
      knock += 1.6 * bump(w, -2.35, 0.05);
      wall.visible = close > 0;
      wall.position.set(MIDDLE, FLOOR + HIGH / 2 + (1 - close) * 20, DEEP / 2 + (1 - close) * 6);
      wall.rotation.x = (1 - close) * -1.4;
      truck.position.y = -0.16 * knock;
    },
  };
}

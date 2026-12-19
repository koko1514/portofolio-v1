import * as THREE from "three";
import { lerp, seg, smooth } from "@/lib/math";

/** One blade passes above the cloth, one below. */
export function createScissors() {
  const group = new THREE.Group();
  const steel = new THREE.MeshLambertMaterial({ color: "#f4f0ff", side: THREE.DoubleSide });
  const teal = new THREE.MeshLambertMaterial({ color: "#3aa79a" });
  const outline = [
    [0.9, -0.5],
    [0.5, 0.45],
    [-1, 0.5],
    [-8.4, 0.02],
    [-8.4, -0.06],
    [-1, -0.5],
  ];
  const halves = [1, -1].map((e) => {
    const half = new THREE.Group();
    const blade = new THREE.Mesh(
      new THREE.ExtrudeGeometry(
        new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y * e))),
        {
          depth: 0.22,
          bevelEnabled: true,
          bevelSize: 0.05,
          bevelThickness: 0.05,
          bevelSegments: 1,
        },
      ),
      steel,
    );
    blade.position.z = e > 0 ? 0.02 : -0.28;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.75, 0.5), teal);
    arm.position.set(2, -0.75 * e, 0);
    arm.rotation.z = -0.38 * e;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.4, 10, 26), teal);
    handle.scale.set(1.25, 1, 1);
    handle.position.set(4.7, -1.85 * e, 0);
    half.add(blade, arm, handle);
    group.add(half);
    return half;
  });
  const screw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.7, 14),
    new THREE.MeshLambertMaterial({ color: "#f2a541" }),
  );
  screw.rotation.x = Math.PI / 2;
  group.add(screw);

  return {
    group,
    update(w: number, z: number) {
      const enter = seg(w, 3.75, 4.35);
      const cut = seg(w, 4.35, 4.62);
      const leave = seg(w, 4.7, 5.15);
      const open =
        cut > 0 ? 0.36 * (1 - smooth(cut)) : 0.36 * Math.abs(Math.cos(enter * Math.PI * 2));
      group.visible = w > 3.72 && w < 5.2;
      group.position.set(lerp(40, 10.4, smooth(enter)) - cut * 6 + leave * leave * 46, 0.1, z);
      halves[0].rotation.z = -open;
      halves[1].rotation.z = open;
    },
  };
}

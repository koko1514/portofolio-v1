import * as THREE from "three";
import { projects, type ProjectSlug } from "@/lib/data";
import { ease, seg } from "@/lib/math";
import { createDiskModel } from "../disk";
import { HELD } from "../passage";

// The last scene: every project is a disk on the shelf. Pick one to open its page.

/** Where the middle of the shelf hangs. */
export const SHELF = { y: -80, z: -9 };
const SCALE = 1.72;

/** A disk on its way from the shelf (0) to the camera (1). */
export type Flight = { slug: ProjectSlug; at: number };

export function createShelf() {
  const group = new THREE.Group();
  group.position.set(0, SHELF.y, SHELF.z);
  const wood = new THREE.MeshLambertMaterial({ color: "#1b1440" });
  const edge = new THREE.MeshLambertMaterial({ color: "#f5a83c" });
  const planks = [0, 1, 2].map(() => {
    const plank = new THREE.Group();
    const board = new THREE.Mesh(new THREE.BoxGeometry(1, 0.3, 2.4), wood);
    const front = new THREE.Mesh(new THREE.BoxGeometry(1, 0.3, 0.1), edge);
    front.position.z = 1.22;
    plank.add(board, front);
    group.add(plank);
    return plank;
  });
  const disks = projects.map(({ slug, label, color }) => {
    const { group: disk, parts } = createDiskModel(label, color);
    disk.scale.setScalar(SCALE);
    group.add(disk);
    return { slug, disk, parts, lift: 0 };
  });
  const targets = disks.flatMap((d) => d.parts);
  const ray = new THREE.Raycaster();
  const held = new THREE.Vector3();
  const facing = new THREE.Quaternion();

  return {
    group,
    /** The disk under a point of the window, in units from -1 to 1. */
    at(point: THREE.Vector2, camera: THREE.Camera): ProjectSlug | undefined {
      ray.setFromCamera(point, camera);
      const hit = ray.intersectObjects(targets, false)[0]?.object;
      return disks.find((d) => d.parts.some((p) => p === hit))?.slug;
    },
    update(w: number, t: number, tall: boolean, hovered: ProjectSlug | null) {
      const columns = tall ? 3 : 5;
      const rows = Math.ceil(disks.length / columns);
      const step = tall ? 3.05 : 3.4;
      const top = ((rows - 1) * 3.7) / 2;
      planks.forEach((plank, i) => {
        plank.visible = i < rows;
        plank.scale.x = columns * step + 0.6;
        plank.position.y = top - i * 3.7 - 1.55;
      });
      disks.forEach((d, i) => {
        const row = Math.floor(i / columns);
        const inRow = Math.min(columns, disks.length - row * columns);
        const fall = seg(w, 16.1 + i * 0.05, 16.55 + i * 0.05);
        const land = 1 - (1 - fall) ** 3;
        d.lift += ((hovered === d.slug ? 1 : 0) - d.lift) * 0.2;
        d.disk.position.set(
          ((i % columns) - (inRow - 1) / 2) * step,
          top - row * 3.7 + (1 - land) * 16 + d.lift * 0.35,
          d.lift * 1.4,
        );
        d.disk.rotation.set(
          -0.08 * (1 - d.lift),
          (1 - land) * 5 + Math.sin(t * 0.8 + i) * 0.05,
          (i % 2 ? 0.03 : -0.03) * (1 - d.lift),
        );
      });
    },
    /** After `update`, with the camera in place: takes one disk off the shelf and holds it in front of the camera. */
    fly({ slug, at }: Flight, camera: THREE.PerspectiveCamera, fov: number, aspect: number) {
      const disk = disks.find((d) => d.slug === slug)?.disk;
      if (!disk) return;
      const k = ease(at);
      const seen = 2 * Math.tan((fov * Math.PI) / 360) * Math.min(1, aspect);
      camera.getWorldDirection(held).multiplyScalar((1.6 * SCALE) / (HELD * seen));
      held.add(camera.position).sub(group.position);
      disk.position.lerp(held, k);
      disk.position.y += Math.sin(k * Math.PI) * 1.2;
      disk.quaternion.slerp(facing.copy(camera.quaternion), k);
      disk.rotateY(k * Math.PI * 2);
    },
  };
}

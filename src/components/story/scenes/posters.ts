import * as THREE from "three";
import { PIXEL } from "@/lib/fonts";
import { ease, lerp, seg, smooth } from "@/lib/math";
import { makeCanvas } from "@/lib/pixels";
import type { Speech } from "@/lib/speech";

// Scene four: ten made-up titles from the app's own screenshots, three copies each while they fly.
/** Which country each of the ten titles comes from, in the order of `countries` in text.ts. */
const FROM = [0, 0, 0, 1, 2, 2, 3, 4, 4, 4];
/** The title that stops at 42:10. */
const HERO = 7;
const place = FROM.map((c, i) => FROM.slice(0, i).filter((x) => x === c).length);

/** How much of the hero has been watched, 0 to 1. */
export const watched = (w: number) => 1 - (1 - seg(w, 9.15, 9.7)) ** 2;

export function createPosters(image: HTMLImageElement, speech: Speech) {
  const group = new THREE.Group();
  const atlas = new THREE.Texture(image);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.needsUpdate = true;

  const cards = Array.from({ length: 30 }, (_, i) => {
    const title = i % 10;
    const geometry = new THREE.PlaneGeometry(2.4, 3.6);
    const uv = geometry.attributes.uv;
    for (let j = 0; j < 4; j++)
      uv.setXY(j, ((title % 5) + uv.getX(j)) / 5, (1 - ((title / 5) | 0) + uv.getY(j)) / 2);
    const material = new THREE.MeshBasicMaterial({ map: atlas, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);
    return { mesh, material, title, country: FROM[title], nth: place[title], copy: i >= 10 };
  });

  const signs = speech.t.story.countries.map(() => {
    const { canvas, ctx } = makeCanvas(192, 56);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const tag = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 0.7),
      new THREE.MeshBasicMaterial({ map }),
    );
    group.add(tag);
    return { tag, ctx, map };
  });
  const tags = signs.map((s) => s.tag);
  function speak({ t }: Speech) {
    signs.forEach(({ ctx, map }, i) => {
      ctx.fillStyle = "#f2a541";
      ctx.fillRect(0, 0, 192, 56);
      ctx.fillStyle = "#1b1440";
      ctx.font = `56px ${PIXEL}`;
      ctx.textAlign = "center";
      ctx.fillText(t.story.countries[i], 96, 45);
      map.needsUpdate = true;
    });
  }
  speak(speech);

  const track = new THREE.Mesh(
    new THREE.BoxGeometry(1, 0.34, 0.1),
    new THREE.MeshBasicMaterial({ color: "#1b1440" }),
  );
  const fill = new THREE.Mesh(
    new THREE.BoxGeometry(1, 0.34, 0.14),
    new THREE.MeshBasicMaterial({ color: "#f2a541" }),
  );
  group.add(track, fill);

  const flying = new THREE.Vector3();
  const sorted = new THREE.Vector3();
  const front = new THREE.Vector3();

  return {
    group,
    /** Writes the names of the countries, in another language. */
    speak,
    update(w: number, t: number, tall: boolean) {
      const rise = smooth(seg(w, 6.25, 7.1));
      const focus = ease(seg(w, 8.75, 9.25));
      const leave = seg(w, 10.3, 10.75);
      front.set(tall ? 0 : 0.2, tall ? -1.75 : 0.5, -1);

      cards.forEach(({ mesh, material, title, country, nth, copy }, i) => {
        const angle = i * 2.4 + w * 2.3 + t * 0.12;
        const radius = 6.5 + (i % 5) * 3.1;
        const sort = ease(seg(w, 7.55 + title * 0.03, 8.05 + title * 0.03));
        const height = (((i * 1.73 + w * 7) % 24) + 24) % 24;
        flying.set(
          Math.cos(angle) * radius,
          height - 12 - (1 - rise) * 46,
          -9 + Math.sin(angle) * radius,
        );
        // on a phone the countries are rows, on a wide screen they are columns
        if (copy) sorted.copy(flying).multiplyScalar(2.4);
        else if (tall) sorted.set(-1.5 + nth * 2.15, 5.4 - country * 3.1, -9);
        else sorted.set((country - 2) * 3.1, 4.1 - nth * 4, -9);

        let scale = copy ? 1 - sort : tall ? lerp(1, 0.78, sort) : 1;
        mesh.position.lerpVectors(flying, sorted, sort);
        mesh.position.z += Math.sin(sort * Math.PI) * 5;
        mesh.rotation.set(
          0,
          (1 - sort) * Math.sin(angle) * 1.1,
          (1 - sort) * Math.sin(angle * 1.3) * 0.35,
        );
        material.color.setScalar(1);

        if (i === HERO) {
          mesh.position.lerp(front, focus);
          mesh.rotation.y += Math.PI * 2 * focus;
          scale = lerp(scale, tall ? 1.18 : 1.75, focus);
          if (leave) {
            mesh.rotation.x = -leave * 1.57;
            mesh.position.y -= leave * leave * 6;
            scale *= 1 - leave * 0.5;
          }
        } else {
          mesh.position.z -= focus * 9;
          material.color.setScalar(1 - focus * 0.72);
          mesh.position.y -= leave * leave * (26 + i * 3);
        }
        mesh.scale.setScalar(Math.max(0.001, scale));
        mesh.visible = scale > 0.01;
      });

      tags.forEach((tag, i) => {
        const show = seg(w, 8 + i * 0.05, 8.2 + i * 0.05) * (1 - focus);
        tag.visible = show > 0;
        tag.scale.set(tall ? 0.8 : 1, show, 1);
        if (tall) tag.position.set(-3.55, 5.4 - i * 3.1, -8.9);
        else tag.position.set((i - 2) * 3.1, 6.4, -8.9);
      });

      const width = tall ? 2.83 : 4.2;
      const part = watched(w) * 0.42; // 42:10 into the film
      track.visible = fill.visible = focus > 0.9 && !leave;
      track.position.set(front.x, tall ? -4.15 : -3.1, -0.9);
      track.scale.x = width;
      fill.scale.x = Math.max(0.001, width * part);
      fill.position.set(front.x - width / 2 + (width * part) / 2, track.position.y, -0.88);
    },
  };
}

import { projects } from "@/lib/data";
import type { Ink } from "@/lib/palette";
import type { Text } from "@/lib/text";

export type ProgramId =
  "lead-time" | "daftar-tonton" | "about" | "music" | "coachbuilding" | "projects" | "tools";

/** One block of an icon: colour, x, y, width, height, on a 16 by 16 grid. */
type Block = [Ink, number, number, number, number];

export type Program = {
  id: ProgramId;
  /** The name of its project. The other programs have their name in text.ts. */
  label?: string;
  color: string;
  /** Window width in pixels. */
  width: number;
  /** The page with the same content, if there is one. */
  href?: string;
  icon: Block[];
};

const project = (id: ProgramId, width: number, icon: Block[]): Program => {
  const { label, color } = projects.find((p) => p.slug === id)!;
  return { id, label, color, width, href: `/projects/${id}`, icon };
};

// prettier-ignore
export const programs: Program[] = [
  {
    id: "projects", color: "#f2a541", width: 680, href: "/projects",
    icon: [
      ["ink", 1, 2, 7, 3], ["ink", 0, 3, 16, 12], ["orange", 2, 3, 5, 2], ["cream", 3, 5, 10, 3],
      ["orange", 1, 7, 14, 7], ["red", 1, 12, 14, 2], ["cream", 6, 9, 4, 2],
    ],
  },
  project("coachbuilding", 640, [
    ["ink", 0, 3, 16, 10], ["teal", 1, 4, 14, 8], ["cream", 2, 5, 3, 3], ["cream", 6, 5, 3, 3],
    ["cream", 11, 5, 3, 4], ["orange", 1, 10, 14, 1], ["ink", 2, 11, 4, 4], ["ink", 10, 11, 4, 4],
    ["cream", 3, 12, 2, 2], ["cream", 11, 12, 2, 2],
  ]),
  project("daftar-tonton", 820, [
    ["ink", 5, 1, 1, 2], ["ink", 10, 1, 1, 2], ["ink", 6, 3, 1, 1], ["ink", 9, 3, 1, 1],
    ["ink", 1, 4, 14, 10], ["red", 2, 5, 12, 8], ["teal", 3, 6, 8, 6],
    ["cream", 6, 7, 1, 4], ["cream", 7, 8, 1, 2], ["cream", 12, 6, 1, 2], ["cream", 12, 9, 1, 1],
    ["ink", 3, 14, 2, 1], ["ink", 11, 14, 2, 1],
  ]),
  project("lead-time", 800, [
    ["ink", 1, 1, 14, 14], ["cream", 2, 2, 12, 2], ["cream", 2, 12, 12, 2],
    ["orange", 4, 4, 8, 8], ["red", 4, 6, 8, 1], ["red", 4, 9, 8, 1],
  ]),
  {
    id: "tools", color: "#9fce72", width: 720,
    icon: [
      ["ink", 5, 1, 6, 4], ["cream", 6, 2, 4, 3], ["ink", 0, 4, 16, 11], ["red", 1, 5, 14, 4],
      ["orange", 1, 10, 14, 4], ["ink", 6, 8, 4, 4], ["cream", 7, 9, 2, 2],
    ],
  },
  {
    id: "about", color: "#57b3a6", width: 740,
    icon: [
      ["ink", 3, 0, 10, 12], ["ink", 2, 11, 12, 5], ["orange", 4, 4, 8, 7],
      ["ink", 4, 6, 3, 2], ["ink", 9, 6, 3, 2], ["cream", 5, 6, 1, 1], ["cream", 10, 6, 1, 1],
      ["red", 7, 9, 2, 1], ["cream", 3, 12, 10, 4],
    ],
  },
  {
    id: "music", color: "#f09aa6", width: 660,
    icon: [
      ["ink", 5, 1, 6, 14], ["ink", 3, 2, 10, 12], ["ink", 2, 3, 12, 10], ["ink", 1, 5, 14, 6],
      ["blue", 4, 4, 3, 1], ["blue", 3, 5, 1, 2], ["blue", 9, 11, 3, 1], ["blue", 12, 9, 1, 2],
      ["pink", 6, 5, 4, 6], ["pink", 5, 6, 6, 4], ["cream", 7, 7, 2, 2],
    ],
  },
];

export const nameOf = ({ id, label }: Program, t: Text) =>
  label ?? t.os.names[id as keyof Text["os"]["names"]];
export const isProgram = (id: string): id is ProgramId => programs.some((p) => p.id === id);

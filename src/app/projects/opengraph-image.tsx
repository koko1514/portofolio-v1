import { person } from "@/lib/data";
import { shareImage, shareSize } from "@/lib/share-image";

export const size = shareSize;
export const contentType = "image/png";
export const alt = `Projects by ${person.shortName}`;

export default function Image() {
  return shareImage("Projects", `By ${person.shortName}`, "#2c3bb0");
}

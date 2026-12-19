import { person } from "@/lib/data";
import { shareImage, shareSize } from "@/lib/share-image";

export const size = shareSize;
export const contentType = "image/png";
export const alt = `${person.shortName}, ${person.role}`;

export default function Image() {
  return shareImage(person.shortName, person.role);
}

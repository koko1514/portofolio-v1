import { shareImage, shareSize } from "@/lib/share-image";
import { SPEECH } from "@/lib/speech";

const { person } = SPEECH.id;

export const size = shareSize;
export const contentType = "image/png";
export const alt = `${person.shortName}, ${person.role}`;

export default function Image() {
  return shareImage(person.shortName, person.role);
}

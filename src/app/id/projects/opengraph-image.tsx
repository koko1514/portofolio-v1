import { shareImage, shareSize } from "@/lib/share-image";
import { SPEECH } from "@/lib/speech";

const { person, t } = SPEECH.id;

export const size = shareSize;
export const contentType = "image/png";
export const alt = t.list.sharedAlt(person.shortName);

export default function Image() {
  return shareImage(t.projects, t.list.shared(person.shortName), "#2c3bb0");
}

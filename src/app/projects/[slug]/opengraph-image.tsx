import { projectIn } from "@/lib/content";
import { projects } from "@/lib/data";
import { shareImage, shareSize } from "@/lib/share-image";
import { SPEECH } from "@/lib/speech";

const { person, t } = SPEECH.en;

export const size = shareSize;
export const contentType = "image/png";
export const alt = t.project.sharedAlt;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { title, label, color } = projectIn("en", (await params).slug)!;
  return shareImage(title, t.project.shared(label, person.shortName), "#1b1440", color);
}

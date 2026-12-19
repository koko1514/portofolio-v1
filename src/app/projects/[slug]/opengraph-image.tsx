import { person, projectBySlug, projects } from "@/lib/data";
import { shareImage, shareSize } from "@/lib/share-image";

export const size = shareSize;
export const contentType = "image/png";
export const alt = "Project title over four coloured stripes";
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const project = projectBySlug((await params).slug)!;
  return shareImage(
    project.title,
    `${project.label}, by ${person.shortName}`,
    "#1b1440",
    project.color,
  );
}

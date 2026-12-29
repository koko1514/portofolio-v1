import ProjectPage, { projectMetadata, type ProjectProps } from "@/components/pages/ProjectPage";
import { projects } from "@/lib/data";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));
export const generateMetadata = async ({ params }: ProjectProps) =>
  projectMetadata("en", (await params).slug);

export default async function Page({ params }: ProjectProps) {
  return <ProjectPage lang="en" slug={(await params).slug} />;
}

import ProjectPage, { projectMetadata, type ProjectProps } from "@/components/pages/ProjectPage";
import { projects } from "@/lib/data";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));
export const generateMetadata = async ({ params }: ProjectProps) =>
  projectMetadata("id", (await params).slug);

export default async function Page({ params }: ProjectProps) {
  return <ProjectPage lang="id" slug={(await params).slug} />;
}

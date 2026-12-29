import ProjectsPage, { projectsMetadata } from "@/components/pages/ProjectsPage";

export const metadata = projectsMetadata("id");

export default function Page() {
  return <ProjectsPage lang="id" />;
}

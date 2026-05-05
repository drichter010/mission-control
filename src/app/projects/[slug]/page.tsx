import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import ProjectDetailView from "@/components/ProjectDetailView";
import { readProject, resolveHooks } from "@/lib/projects";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await readProject(slug);
  if (!project) notFound();
  const hooks = await resolveHooks(project.hooks);

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title={`Projects / ${project.title}`}
        status={{ label: project.status.toUpperCase(), tone: "online" }}
      />
      <div className="flex-1 px-8 py-8 max-w-6xl">
        <ProjectDetailView project={project} hooks={hooks} />
      </div>
    </div>
  );
}

import PageHeader from "@/components/PageHeader";
import SectionHeader from "@/components/SectionHeader";
import ProjectsList from "@/components/ProjectsList";

export default function ProjectsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Projects"
        status={{ label: "LIVE · WATCHING projects/", tone: "online" }}
      />
      <div className="flex-1 px-8 py-8 max-w-5xl">
        <section>
          <SectionHeader
            label="Active Projects"
            trailing={
              <span className="font-mono text-[10px] tracking-wider text-muted-foreground">
                workspace/projects/
              </span>
            }
          />
          <div className="mt-3">
            <ProjectsList />
          </div>
        </section>
      </div>
    </div>
  );
}

import PageHeader from "@/components/PageHeader";
import SectionHeader from "@/components/SectionHeader";
import DocsWorkspace from "@/components/DocsWorkspace";

export default function DocsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Docs"
        status={{ label: "LIVE · WATCHING docs/", tone: "online" }}
      />
      <div className="flex-1 px-8 py-8 max-w-5xl">
        <section>
          <SectionHeader
            label="Library"
            trailing={
              <span className="font-mono text-[10px] tracking-wider text-muted-foreground">
                workspace/docs/
              </span>
            }
          />
          <div className="mt-3">
            <DocsWorkspace />
          </div>
        </section>
      </div>
    </div>
  );
}

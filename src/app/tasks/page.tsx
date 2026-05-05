import PageHeader from "@/components/PageHeader";
import SectionHeader from "@/components/SectionHeader";
import TasksWorkspace from "@/components/TasksWorkspace";
import AgentRunsStrip from "@/components/AgentRunsStrip";

export default function TasksPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Tasks"
        status={{ label: "LIVE · WATCHING tasks/", tone: "online" }}
      />
      <div className="flex-1 px-8 py-8 max-w-6xl">
        <section className="mb-10">
          <SectionHeader label="Your Task Board" />
          <div className="mt-3">
            <TasksWorkspace />
          </div>
        </section>

        <section>
          <SectionHeader
            label="Recent Agent Runs"
            trailing={
              <span className="font-mono text-[10px] tracking-wider text-muted-foreground">
                proof-of-execution · live
              </span>
            }
          />
          <div className="mt-3">
            <AgentRunsStrip />
          </div>
        </section>
      </div>
    </div>
  );
}

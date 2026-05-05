import PageHeader from "@/components/PageHeader";
import SectionHeader from "@/components/SectionHeader";
import CalendarWorkspace from "@/components/CalendarWorkspace";

export default function CalendarPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Calendar"
        status={{ label: "LIVE · cron MCP read-through", tone: "online" }}
      />
      <div className="flex-1 px-8 py-8 max-w-5xl">
        <section>
          <SectionHeader
            label="Cron Scheduler"
            trailing={
              <span className="font-mono text-[10px] tracking-wider text-muted-foreground">
                openclaw cron list --json
              </span>
            }
          />
          <div className="mt-3">
            <CalendarWorkspace />
          </div>
        </section>
      </div>
    </div>
  );
}

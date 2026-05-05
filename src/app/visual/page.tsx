import PageHeader from "@/components/PageHeader";
import SectionHeader from "@/components/SectionHeader";
import AgentOffice from "@/components/AgentOffice";
import { readTeam } from "@/lib/team";

export default async function VisualPage() {
  const team = await readTeam();

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Agent Office"
        status={{ label: "LIVE · 1 ROOM ACTIVE", tone: "online" }}
      />
      <div className="flex-1 px-8 py-8 max-w-6xl">
        <section>
          <SectionHeader
            label="The Office"
            trailing={
              <span className="font-mono text-[10px] tracking-wider text-muted-foreground">
                {team
                  ? `${team.departments.length + 1} chambers · 1 staffed`
                  : "team.json missing"}
              </span>
            }
          />
          <div className="mt-3">
            {team ? (
              <AgentOffice departments={team.departments} />
            ) : (
              <div className="border border-lab-red/40 rounded-md bg-lab-red/5 px-5 py-4 font-mono text-sm">
                <span className="text-lab-red">team.json missing</span>
                <p className="mt-1 text-muted-foreground">
                  Expected at{" "}
                  <code className="text-foreground/80">
                    ~/.openclaw/workspace/team.json
                  </code>
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="mt-8">
          <p className="font-mono text-[11px] text-muted-foreground/70 leading-relaxed max-w-2xl">
            Senku&apos;s lab pulses live from <code className="text-foreground/80">/api/heartbeat</code> +{" "}
            <code className="text-foreground/80">/api/tasks/stream</code>. Vacant rooms light up as the planned departments are hired (one real subagent per room). The walls are intentionally chalkboard-plain — the office gets richer as the org does.
          </p>
        </section>
      </div>
    </div>
  );
}

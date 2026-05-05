import PageHeader from "@/components/PageHeader";
import SectionHeader from "@/components/SectionHeader";
import PixelSenku from "@/components/PixelSenku";
import { readTeam } from "@/lib/team";

export default async function TeamPage() {
  const team = await readTeam();

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Team"
        status={{
          label: team
            ? `1 ACTIVE · ${team.departments.length} PLANNED`
            : "MISSING",
          tone: team ? "online" : "warn",
        }}
      />

      <div className="flex-1 px-8 py-8 max-w-4xl">
        {!team ? (
          <div className="border border-lab-red/40 rounded-md bg-lab-red/5 px-5 py-4 font-mono text-sm">
            <span className="text-lab-red">team.json missing</span>
            <p className="mt-1 text-muted-foreground">
              Expected at{" "}
              <code className="text-foreground/80">
                ~/.openclaw/workspace/team.json
              </code>
            </p>
          </div>
        ) : (
          <>
            {/* Mission */}
            <section className="mb-10">
              <SectionHeader label="Mission" />
              <div className="mt-3 border border-border rounded-md bg-card overflow-hidden">
                <div className="chalk-formulas px-6 py-6">
                  <blockquote className="text-base text-foreground/95 leading-relaxed italic border-l-2 border-lab-amber pl-4">
                    {team.mission}
                  </blockquote>
                </div>
              </div>
            </section>

            {/* Founder */}
            <section className="mb-10">
              <SectionHeader label="Founder" />
              <div className="mt-3 border border-border rounded-md bg-card px-5 py-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 shrink-0 rounded-md bg-lab-amber/15 border border-lab-amber/30 flex items-center justify-center">
                    <span className="font-pixel text-[12px] text-lab-amber">
                      D
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-base font-medium text-foreground">
                        {team.founder.name}
                      </span>
                      <span className="font-pixel text-[7px] tracking-wider text-lab-amber uppercase">
                        {team.founder.role}
                      </span>
                      <span className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                        · HUMAN
                      </span>
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-muted-foreground">
                      {team.founder.timezone} · since {team.founder.since}
                    </div>
                    <p className="mt-3 text-sm text-foreground/80 leading-relaxed">
                      {team.founder.blurb}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Chief of Staff */}
            <section className="mb-10">
              <SectionHeader label="Chief of Staff" />
              <div className="mt-3 border border-border rounded-md bg-card px-5 py-5 relative overflow-hidden">
                <span className="absolute left-0 top-3 bottom-3 w-[2px] bg-lab-green rounded-sm" />
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 shrink-0 rounded-md bg-lab-green/10 border border-lab-green/30 p-1">
                    <PixelSenku className="w-full h-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-base font-medium text-foreground">
                        {team.chiefOfStaff.name}
                      </span>
                      <span className="font-pixel text-[7px] tracking-wider text-lab-green uppercase">
                        {team.chiefOfStaff.role}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-muted-foreground">
                        <span className="w-1.5 h-1.5 bg-lab-green animate-pixel-blink" />
                        {team.chiefOfStaff.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 font-mono text-[10px] text-muted-foreground flex-wrap">
                      <span className="px-1.5 py-0.5 rounded-sm bg-secondary text-foreground/70">
                        {team.chiefOfStaff.model.replace("anthropic/", "")}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-sm bg-secondary text-foreground/70">
                        {team.chiefOfStaff.creature}
                      </span>
                      <span>· since {team.chiefOfStaff.since}</span>
                    </div>
                    <p className="mt-3 text-sm text-foreground/80 leading-relaxed">
                      {team.chiefOfStaff.blurb}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground italic">
                      {team.chiefOfStaff.currentRole}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[10px] text-muted-foreground">
                      <span>defined in:</span>
                      {team.chiefOfStaff.files.map((f) => (
                        <code
                          key={f}
                          className="px-1.5 py-0.5 rounded-sm bg-background border border-border text-foreground/70"
                        >
                          {f}
                        </code>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Departments */}
            <section>
              <SectionHeader
                label="Departments"
                trailing={
                  <span className="font-mono text-[10px] tracking-wider text-muted-foreground">
                    PLANNED · NOT YET HIRED
                  </span>
                }
              />
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {team.departments.map((d) => (
                  <div
                    key={d.id}
                    className="border border-border rounded-md bg-card px-4 py-4 opacity-80 hover:opacity-100 transition-opacity"
                  >
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-sm font-medium text-foreground">
                        {d.name}
                      </span>
                      <span className="font-pixel text-[7px] tracking-wider text-muted-foreground uppercase">
                        PLANNED
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                      {d.domain}
                    </div>
                    <p className="mt-2 text-xs text-foreground/70 leading-relaxed">
                      {d.blurb}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

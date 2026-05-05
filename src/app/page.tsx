import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import SectionHeader from "@/components/SectionHeader";
import HeartbeatPanel from "@/components/HeartbeatPanel";

const navCards = [
  { href: "/tasks", label: "Tasks", desc: "Backlog · in-flight · done." },
  { href: "/calendar", label: "Calendar", desc: "Cron jobs + proof they ran." },
  { href: "/projects", label: "Projects", desc: "Pinned tasks, docs, memories." },
  { href: "/memory", label: "Memory", desc: "Daily journal + long-term." },
  { href: "/docs", label: "Docs", desc: "Briefs, newsletters, content." },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Cockpit"
        status={{ label: "PHASE 1A · SKELETON", tone: "online" }}
      />

      <div className="flex-1 px-8 py-8 max-w-5xl">
        <section className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome, Commander.
          </h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
            Mission Control is wired to the live OpenClaw workspace at{" "}
            <span className="font-mono text-foreground/80">~/.openclaw/workspace/</span>.
            The heartbeat below reflects what&apos;s on disk right now — when Senku
            writes a memory file or a task lands, this panel updates without a
            refresh.
          </p>
        </section>

        <section className="mb-10">
          <SectionHeader label="Live Heartbeat" trailing={
            <span className="font-mono text-[10px] tracking-wider text-muted-foreground">
              SSE · /api/heartbeat
            </span>
          } />
          <div className="mt-3">
            <HeartbeatPanel />
          </div>
        </section>

        <section>
          <SectionHeader label="Phase 1 Screens" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
            {navCards.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="border border-border rounded-md bg-card px-4 py-3 hover:border-lab-green/50 hover:bg-card/80 transition-colors group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    {c.label}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground group-hover:text-lab-green">
                    →
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{c.desc}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

type NormalizedJob = {
  id: string;
  name: string;
  description: string | null;
  cron: string | null;
  every: string | null;
  at: string | null;
  tz: string | null;
  enabled: boolean;
  agent: string | null;
  channel: string | null;
  to: string | null;
  nextRunAt: string | null;
  lastRunAt: string | null;
  kind: "daily" | "hourly" | "recurring" | "one-shot" | "interval" | "unknown";
};

type Status = {
  available: boolean;
  reason?: string;
  enabled?: boolean;
  storePath?: string;
  jobs?: number;
  nextWakeAtMs?: number | null;
};

type Payload = {
  ts: string;
  available: boolean;
  reason?: string;
  status: Status;
  jobs: NormalizedJob[];
};

const KIND_DOT: Record<NormalizedJob["kind"], string> = {
  daily: "bg-lab-green",
  hourly: "bg-lab-green",
  recurring: "bg-lab-amber",
  interval: "bg-lab-amber",
  "one-shot": "bg-primary",
  unknown: "bg-muted-foreground/40",
};

const KIND_LABEL: Record<NormalizedJob["kind"], string> = {
  daily: "DAILY",
  hourly: "HOURLY",
  recurring: "RECURRING",
  interval: "INTERVAL",
  "one-shot": "ONE-SHOT",
  unknown: "—",
};

function shortLocal(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} ${d
    .getHours()
    .toString()
    .padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
}

function nextWakeRelative(ms: number | null | undefined): string {
  if (!ms) return "—";
  const diff = ms - Date.now();
  if (diff <= 0) return "any moment";
  const s = Math.round(diff / 1000);
  if (s < 60) return `in ${s}s`;
  const m = Math.round(s / 60);
  if (m < 60) return `in ${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem > 0 ? `in ${h}h ${rem}m` : `in ${h}h`;
}

export default function CalendarWorkspace() {
  const [data, setData] = useState<Payload | null>(null);
  const [streamConnected, setStreamConnected] = useState(false);

  useEffect(() => {
    const es = new EventSource("/api/cron/stream");
    es.onopen = () => setStreamConnected(true);
    es.onmessage = (msg) => {
      try {
        const parsed = JSON.parse(msg.data) as Payload;
        setData(parsed);
      } catch {}
    };
    es.onerror = () => setStreamConnected(false);
    return () => es.close();
  }, []);

  if (!data) {
    return (
      <div className="border border-border rounded-md bg-card p-6 font-mono text-sm text-muted-foreground">
        ▮ connecting to cron MCP via openclaw CLI…
      </div>
    );
  }

  return (
    <div>
      {/* Status banner */}
      <div className="mb-4">
        {data.available ? (
          <div className="border border-border rounded-md bg-card px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-1.5 h-1.5 bg-lab-green animate-pixel-blink" />
              <span className="font-pixel text-[8px] tracking-[0.18em] text-lab-green">
                CRON SCHEDULER ONLINE
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {data.status.enabled
                  ? `enabled · ${data.status.jobs ?? 0} job(s)`
                  : "disabled"}
              </span>
            </div>
            <div className="flex items-center gap-3 font-mono text-[10px] text-muted-foreground">
              <span>
                next wake: {nextWakeRelative(data.status.nextWakeAtMs ?? null)}
              </span>
              <span className="text-muted-foreground/50">·</span>
              <span>
                {streamConnected ? (
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-lab-green" />
                    WATCHING
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-lab-red" />
                    DISCONNECTED
                  </span>
                )}
              </span>
            </div>
          </div>
        ) : (
          <div className="border border-lab-red/40 rounded-md bg-lab-red/5 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-lab-red" />
              <span className="font-pixel text-[8px] tracking-[0.18em] text-lab-red">
                CRON MCP OFFLINE
              </span>
            </div>
            <p className="mt-2 font-mono text-[11px] text-foreground/80">
              The OpenClaw cron MCP isn&apos;t reachable right now.
            </p>
            {data.reason && (
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                reason: {data.reason}
              </p>
            )}
            <p className="mt-2 text-[11px] text-muted-foreground">
              This screen reflects the *real* state of the scheduler — it
              won&apos;t fake jobs while the source is down.
            </p>
          </div>
        )}
      </div>

      {/* Jobs */}
      {data.available && data.jobs.length === 0 ? (
        <EmptySchedule storePath={data.status.storePath} />
      ) : data.available && data.jobs.length > 0 ? (
        <div className="flex flex-col gap-2">
          {data.jobs.map((j) => (
            <JobCard key={j.id} job={j} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function JobCard({ job }: { job: NormalizedJob }) {
  return (
    <div
      className={`border border-border rounded-md bg-card px-5 py-4 hover:border-lab-green/40 transition-colors ${
        job.enabled ? "" : "opacity-60"
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`w-1.5 h-1.5 mt-1.5 shrink-0 ${KIND_DOT[job.kind]}`}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-pixel text-[7px] tracking-wider text-muted-foreground">
              {KIND_LABEL[job.kind]}
            </span>
            <span className="text-sm font-medium text-foreground">
              {job.name}
            </span>
            {!job.enabled && (
              <span className="font-mono text-[9px] tracking-wider text-muted-foreground uppercase">
                disabled
              </span>
            )}
          </div>

          {job.description && (
            <p className="mt-1 text-xs text-muted-foreground">
              {job.description}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-muted-foreground">
            {job.cron && (
              <span>
                cron <span className="text-foreground/85">{job.cron}</span>
                {job.tz ? <span className="text-muted-foreground/70"> ({job.tz})</span> : null}
              </span>
            )}
            {job.every && (
              <span>
                every <span className="text-foreground/85">{job.every}</span>
              </span>
            )}
            {job.at && (
              <span>
                at <span className="text-foreground/85">{shortLocal(job.at)}</span>
              </span>
            )}
            {job.nextRunAt && (
              <span>
                next <span className="text-foreground/85">{shortLocal(job.nextRunAt)}</span>
              </span>
            )}
            {job.lastRunAt && (
              <span>
                last <span className="text-foreground/85">{shortLocal(job.lastRunAt)}</span>
              </span>
            )}
            {job.agent && (
              <span>
                agent <span className="text-foreground/85">{job.agent}</span>
              </span>
            )}
            {job.channel && job.to && (
              <span>
                → <span className="text-foreground/85">{job.channel}:{job.to}</span>
              </span>
            )}
          </div>
        </div>
        <span className="font-mono text-[10px] text-muted-foreground/60 shrink-0">
          {job.id}
        </span>
      </div>
    </div>
  );
}

function EmptySchedule({ storePath }: { storePath?: string }) {
  return (
    <div className="border border-border rounded-md bg-card overflow-hidden">
      <div className="chalk-formulas px-8 py-12 flex flex-col items-center text-center">
        <h3 className="text-base font-medium text-foreground">
          No cron jobs scheduled yet.
        </h3>
        <p className="mt-2 text-sm text-muted-foreground max-w-md">
          The scheduler is online and watching — when Senku schedules
          a recurring job (or you add one via the CLI), it shows up here live.
        </p>
        <div className="mt-4 font-mono text-[11px] text-muted-foreground bg-background/60 border border-border rounded px-3 py-2">
          openclaw cron add --name &quot;morning brief&quot; --cron &quot;0 7 * * *&quot; --message &quot;…&quot;
        </div>
        {storePath && (
          <p className="mt-3 font-mono text-[10px] tracking-wider text-muted-foreground/70 uppercase">
            store · {storePath}
          </p>
        )}
      </div>
    </div>
  );
}

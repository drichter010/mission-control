"use client";

import { useEffect, useState } from "react";

type AgentRun = {
  taskId: string;
  taskKind: string | null;
  label: string | null;
  task: string;
  status: string;
  createdAt: string;
  startedAt: string | null;
  endedAt: string | null;
  terminalOutcome: string | null;
  durationMs: number | null;
};

type Payload = {
  ts: string;
  available: boolean;
  totalRows: number;
  runs: AgentRun[];
};

function fmtTime(iso: string): string {
  const d = new Date(iso);
  return `${d.getHours().toString().padStart(2, "0")}:${d
    .getMinutes()
    .toString()
    .padStart(2, "0")}:${d.getSeconds().toString().padStart(2, "0")}`;
}

function fmtDuration(ms: number | null): string {
  if (ms === null) return "—";
  if (ms < 1000) return `${ms}ms`;
  const s = ms / 1000;
  if (s < 60) return `${s.toFixed(1)}s`;
  const m = s / 60;
  return `${m.toFixed(1)}m`;
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-muted-foreground/40",
  running: "bg-lab-green animate-pixel-blink",
  "in-progress": "bg-lab-green animate-pixel-blink",
  completed: "bg-lab-green",
  succeeded: "bg-lab-green",
  failed: "bg-lab-red",
  errored: "bg-lab-red",
  cancelled: "bg-muted-foreground/60",
};

function statusDot(status: string): string {
  return STATUS_COLORS[status] ?? "bg-muted-foreground/60";
}

export default function AgentRunsStrip() {
  const [data, setData] = useState<Payload | null>(null);

  useEffect(() => {
    const es = new EventSource("/api/agent-runs/stream");
    es.onmessage = (msg) => {
      try {
        const parsed = JSON.parse(msg.data) as Payload;
        setData(parsed);
      } catch {}
    };
    return () => es.close();
  }, []);

  if (!data) {
    return (
      <div className="border border-border rounded-md bg-card px-4 py-3 font-mono text-[12px] text-muted-foreground">
        ▮ connecting to ~/.openclaw/tasks/runs.sqlite…
      </div>
    );
  }

  if (!data.available) {
    return (
      <div className="border border-border rounded-md bg-card px-4 py-3 font-mono text-[12px] text-lab-red">
        ⚠ task_runs database not reachable
      </div>
    );
  }

  return (
    <div className="border border-border rounded-md bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-secondary/40">
        <span className="font-pixel text-[8px] tracking-[0.18em] text-foreground/80">
          AGENT RUNS · runs.sqlite
        </span>
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {data.runs.length} of {data.totalRows.toLocaleString()} shown
        </span>
      </div>
      {data.runs.length === 0 ? (
        <div className="px-6 py-8 text-center font-mono text-[12px] text-muted-foreground">
          ▮ no agent runs recorded yet — Senku hasn&apos;t executed any
          formal OpenClaw tasks. They&apos;ll appear here the moment one fires.
        </div>
      ) : (
        <div className="divide-y divide-border">
          {data.runs.map((r) => (
            <div
              key={r.taskId}
              className="grid grid-cols-[64px_14px_1fr_64px] gap-3 px-4 py-2 items-center font-mono text-[12px]"
            >
              <span className="tabular-nums text-muted-foreground">
                {fmtTime(r.startedAt ?? r.createdAt)}
              </span>
              <span
                className={`w-1.5 h-1.5 ${statusDot(r.status)}`}
                title={r.status}
              />
              <span className="truncate text-foreground/85">
                {r.label ?? r.taskKind ?? "task"}
                {r.task ? (
                  <span className="text-muted-foreground"> · {r.task}</span>
                ) : null}
              </span>
              <span className="text-right text-muted-foreground tabular-nums">
                {fmtDuration(r.durationMs)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

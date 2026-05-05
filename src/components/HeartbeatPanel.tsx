"use client";

import { useEffect, useState } from "react";

type Heartbeat = {
  ts: string;
  workspaceRoot: string;
  memory: { dailyFiles: number; latest?: { name: string; mtime: string } };
  longTermMemoryExists: boolean;
  tasksDirExists: boolean;
  projectsDirExists: boolean;
  docsDirExists: boolean;
  draftPresent: boolean;
};

export default function HeartbeatPanel() {
  const [hb, setHb] = useState<Heartbeat | null>(null);
  const [pulse, setPulse] = useState(0);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const es = new EventSource("/api/heartbeat");
    es.onopen = () => setConnected(true);
    es.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data);
        setHb(data);
        setPulse((p) => p + 1);
      } catch {}
    };
    es.onerror = () => setConnected(false);
    return () => es.close();
  }, []);

  if (!hb) {
    return (
      <div className="border border-border rounded-md bg-card p-5 font-mono text-sm text-muted-foreground">
        ▮ connecting to filesystem watcher…
      </div>
    );
  }

  const rows: { label: string; value: string; ok: boolean }[] = [
    {
      label: "WORKSPACE",
      value: hb.workspaceRoot,
      ok: true,
    },
    {
      label: "DAILY MEMORY",
      value: hb.memory.latest
        ? `${hb.memory.dailyFiles} file(s) · latest: ${hb.memory.latest.name}`
        : `${hb.memory.dailyFiles} files`,
      ok: hb.memory.dailyFiles > 0,
    },
    {
      label: "LONG-TERM MEMORY",
      value: hb.longTermMemoryExists
        ? "MEMORY.md present"
        : "not created yet",
      ok: hb.longTermMemoryExists,
    },
    {
      label: "TASKS DIR",
      value: hb.tasksDirExists ? "workspace/tasks/" : "not created yet",
      ok: hb.tasksDirExists,
    },
    {
      label: "PROJECTS DIR",
      value: hb.projectsDirExists ? "workspace/projects/" : "not created yet",
      ok: hb.projectsDirExists,
    },
    {
      label: "DOCS DIR",
      value: hb.docsDirExists ? "workspace/docs/" : "not created yet",
      ok: hb.docsDirExists,
    },
  ];

  return (
    <div key={pulse} className="border border-border rounded-md bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-secondary/40">
        <div className="flex items-center gap-2">
          <span
            className={`w-1.5 h-1.5 ${
              connected ? "bg-lab-green animate-pixel-blink" : "bg-lab-red"
            }`}
          />
          <span className="font-pixel text-[8px] tracking-[0.18em] text-foreground/80">
            FILESYSTEM HEARTBEAT
          </span>
        </div>
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {new Date(hb.ts).toLocaleTimeString("en-US", { hour12: false })}
        </span>
      </div>
      <div className="divide-y divide-border">
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-[140px_1fr_16px] gap-3 px-4 py-2.5 items-center"
          >
            <span className="font-pixel text-[7px] tracking-wider text-muted-foreground">
              {row.label}
            </span>
            <span className="font-mono text-[12px] text-foreground/85 truncate">
              {row.value}
            </span>
            <span
              className={`w-1.5 h-1.5 justify-self-end ${
                row.ok ? "bg-lab-green" : "bg-muted-foreground/40"
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

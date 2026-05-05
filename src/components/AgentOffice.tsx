"use client";

import { useEffect, useState } from "react";
import PixelSenku from "./PixelSenku";

type Heartbeat = {
  ts: string;
  workspaceRoot: string;
  memory: { dailyFiles: number };
};

type Task = {
  id: string;
  title: string;
  status: "pending" | "in-progress" | "done" | "cancelled";
  pickedUpAt?: string | null;
};

type Department = {
  id: string;
  name: string;
  domain: string;
  status: "planned" | "active" | "paused";
  blurb: string;
};

type Props = {
  departments: Department[];
};

export default function AgentOffice({ departments }: Props) {
  const [heartbeatConnected, setHeartbeatConnected] = useState(false);
  const [tasks, setTasks] = useState<Task[] | null>(null);

  useEffect(() => {
    const hb = new EventSource("/api/heartbeat");
    hb.onopen = () => setHeartbeatConnected(true);
    hb.onerror = () => setHeartbeatConnected(false);
    return () => hb.close();
  }, []);

  useEffect(() => {
    const es = new EventSource("/api/tasks/stream");
    es.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data);
        if (Array.isArray(data.tasks)) setTasks(data.tasks);
      } catch {}
    };
    return () => es.close();
  }, []);

  const inFlightTask =
    tasks?.find((t) => t.status === "in-progress") ?? null;
  const pendingCount = tasks?.filter((t) => t.status === "pending").length ?? 0;

  const senkuStatus = heartbeatConnected
    ? inFlightTask
      ? "working"
      : pendingCount > 0
        ? "idle-with-backlog"
        : "idle"
    : "offline";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* Senku's lab */}
      <SenkuRoom status={senkuStatus} task={inFlightTask?.title ?? null} />

      {/* Department placeholders */}
      {departments.map((d) => (
        <DeptRoom key={d.id} dept={d} />
      ))}
    </div>
  );
}

function SenkuRoom({
  status,
  task,
}: {
  status: "working" | "idle" | "idle-with-backlog" | "offline";
  task: string | null;
}) {
  const online = status !== "offline";
  return (
    <div
      className={`relative border-2 rounded-md overflow-hidden bg-card transition-all ${
        online ? "border-lab-green/40" : "border-border"
      }`}
    >
      <div className="aspect-[16/12] relative chalk-formulas">
        {/* Tools floating in the room */}
        <div className="absolute top-3 left-3 font-pixel text-[6px] text-lab-green/60 leading-tight">
          E=mc²
          <br />
          H₂O
          <br />
          C₆H₁₂O₆
        </div>
        <div className="absolute top-3 right-3 font-pixel text-[6px] text-lab-amber/60 leading-tight">
          ⚡ 10¹⁰%
        </div>

        {/* Senku centered */}
        <div className="absolute inset-0 flex items-end justify-center pb-6">
          <div className="flex items-end gap-3">
            {/* beaker (left) */}
            <div className="flex flex-col items-center gap-0.5 mb-1">
              <div className="w-2 h-1 bg-lab-amber/40" />
              <div className="w-3 h-4 border border-lab-green/60 bg-lab-green/15 rounded-b-sm" />
            </div>

            <PixelSenku
              className={`w-24 h-24 transition-opacity ${online ? "" : "opacity-40 grayscale"}`}
            />

            {/* clipboard (right) */}
            <div className="mb-1 w-3 h-4 border border-lab-amber/60 bg-card flex items-center justify-center">
              <div className="space-y-[1px]">
                <div className="w-2 h-px bg-lab-amber/80" />
                <div className="w-2 h-px bg-lab-amber/80" />
                <div className="w-1.5 h-px bg-lab-amber/80" />
              </div>
            </div>
          </div>
        </div>

        {/* Floor line */}
        <div className="absolute inset-x-0 bottom-5 h-px bg-lab-green/20" />

        {/* Status corner */}
        <div className="absolute top-2 right-2">
          <span className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-sm bg-background/80 border border-border font-mono text-[8px] tracking-wider">
            {status === "working" && (
              <>
                <span className="w-1.5 h-1.5 bg-lab-green animate-pixel-blink" />
                <span className="text-lab-green">WORKING</span>
              </>
            )}
            {status === "idle" && (
              <>
                <span className="w-1.5 h-1.5 bg-lab-green" />
                <span className="text-foreground/70">IDLE</span>
              </>
            )}
            {status === "idle-with-backlog" && (
              <>
                <span className="w-1.5 h-1.5 bg-lab-amber animate-pixel-blink" />
                <span className="text-lab-amber">BACKLOG</span>
              </>
            )}
            {status === "offline" && (
              <>
                <span className="w-1.5 h-1.5 bg-lab-red" />
                <span className="text-lab-red">OFFLINE</span>
              </>
            )}
          </span>
        </div>

        {/* Room label */}
        <div className="absolute bottom-1 left-2">
          <span className="font-pixel text-[7px] tracking-widest text-foreground/40 uppercase">
            Senku&apos;s Lab
          </span>
        </div>
      </div>

      {/* Caption */}
      <div className="px-3 py-2 border-t border-border bg-card">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Senku</span>
          <span className="font-pixel text-[7px] tracking-wider text-lab-green uppercase">
            CHIEF OF STAFF
          </span>
        </div>
        <p className="mt-0.5 text-[11px] text-muted-foreground truncate">
          {status === "working" && task
            ? `working: ${task}`
            : status === "idle"
              ? "idle · awaiting tasks"
              : status === "idle-with-backlog"
                ? "idle · backlog waiting (heartbeat will pick up)"
                : "offline · check the heartbeat"}
        </p>
      </div>
    </div>
  );
}

function DeptRoom({ dept }: { dept: Department }) {
  return (
    <div className="relative border border-border rounded-md overflow-hidden bg-card">
      <div className="aspect-[16/12] relative chalk-grid opacity-50">
        {/* Empty desk silhouette */}
        <div className="absolute inset-0 flex items-end justify-center pb-6">
          <div className="flex flex-col items-center gap-1">
            {/* monitor */}
            <div className="w-12 h-7 border border-muted-foreground/40 bg-background/40" />
            {/* desk */}
            <div className="w-16 h-1 bg-muted-foreground/30" />
            {/* chair */}
            <div className="w-6 h-2 bg-muted-foreground/20 mt-0.5" />
          </div>
        </div>

        {/* Status corner */}
        <div className="absolute top-2 right-2">
          <span className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-sm bg-background/80 border border-border font-mono text-[8px] tracking-wider text-muted-foreground">
            <span className="w-1.5 h-1.5 bg-muted-foreground/40" />
            <span>VACANT</span>
          </span>
        </div>

        {/* Room label */}
        <div className="absolute bottom-1 left-2">
          <span className="font-pixel text-[7px] tracking-widest text-foreground/40 uppercase">
            {dept.name}
          </span>
        </div>
      </div>

      {/* Caption */}
      <div className="px-3 py-2 border-t border-border bg-card">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground/80">
            {dept.name}
          </span>
          <span className="font-pixel text-[7px] tracking-wider text-muted-foreground uppercase">
            PLANNED
          </span>
        </div>
        <p className="mt-0.5 text-[11px] text-muted-foreground truncate">
          {dept.domain}
        </p>
      </div>
    </div>
  );
}

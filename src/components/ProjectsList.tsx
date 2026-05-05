"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Project = {
  slug: string;
  title: string;
  status: "active" | "queued" | "paused" | "completed";
  priority: "high" | "medium" | "low";
  created: string;
  hooks: { tasks: string[]; docs: string[]; memories: string[] };
  body: string;
};

const STATUS_DOT: Record<Project["status"], string> = {
  active: "bg-lab-green animate-pixel-blink",
  queued: "bg-lab-amber",
  paused: "bg-muted-foreground/40",
  completed: "bg-muted-foreground/60",
};

const STATUS_LABEL: Record<Project["status"], string> = {
  active: "ACTIVE",
  queued: "QUEUED",
  paused: "PAUSED",
  completed: "DONE",
};

const PRIORITY_COLOR: Record<Project["priority"], string> = {
  high: "text-lab-red",
  medium: "text-lab-amber",
  low: "text-muted-foreground",
};

export default function ProjectsList() {
  const [projects, setProjects] = useState<Project[] | null>(null);

  useEffect(() => {
    const es = new EventSource("/api/projects/stream");
    es.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data);
        if (Array.isArray(data.projects)) setProjects(data.projects);
      } catch {}
    };
    return () => es.close();
  }, []);

  if (!projects) {
    return (
      <div className="border border-border rounded-md bg-card p-6 font-mono text-sm text-muted-foreground">
        ▮ loading projects…
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="border border-border rounded-md bg-card overflow-hidden">
        <div className="chalk-formulas px-8 py-12 flex flex-col items-center text-center">
          <h3 className="text-base font-medium text-foreground">
            No projects yet.
          </h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-md">
            Drop a file at{" "}
            <span className="font-mono text-foreground/80">
              workspace/projects/&lt;slug&gt;.md
            </span>{" "}
            with frontmatter (title, status, priority, hooks → tasks/docs/memories).
            It&apos;ll appear here live.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {projects.map((p) => {
        const totalHooks =
          p.hooks.tasks.length + p.hooks.docs.length + p.hooks.memories.length;
        return (
          <Link
            key={p.slug}
            href={`/projects/${p.slug}`}
            className="border border-border rounded-md bg-card px-5 py-4 hover:border-lab-green/40 transition-colors"
          >
            <div className="flex items-start gap-3">
              <span className={`w-1.5 h-1.5 mt-2 shrink-0 ${STATUS_DOT[p.status]}`} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-pixel text-[7px] tracking-wider text-muted-foreground">
                    {STATUS_LABEL[p.status]}
                  </span>
                  <span className={`font-pixel text-[7px] tracking-wider ${PRIORITY_COLOR[p.priority]}`}>
                    P:{p.priority.toUpperCase()}
                  </span>
                  <span className="text-sm font-medium text-foreground">
                    {p.title}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-3 font-mono text-[10px] text-muted-foreground">
                  <span>{p.slug}</span>
                  <span className="text-muted-foreground/50">·</span>
                  <span>
                    {p.hooks.tasks.length} task{p.hooks.tasks.length === 1 ? "" : "s"}
                  </span>
                  <span className="text-muted-foreground/50">·</span>
                  <span>
                    {p.hooks.docs.length} doc{p.hooks.docs.length === 1 ? "" : "s"}
                  </span>
                  <span className="text-muted-foreground/50">·</span>
                  <span>
                    {p.hooks.memories.length} memor{p.hooks.memories.length === 1 ? "y" : "ies"}
                  </span>
                  <span className="text-muted-foreground/50">·</span>
                  <span>{totalHooks} total hooks</span>
                </div>
              </div>
              <span className="font-mono text-[10px] text-muted-foreground/60 group-hover:text-lab-green">→</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";

type Task = {
  id: string;
  filename: string;
  title: string;
  body: string;
  status: "pending" | "in-progress" | "done" | "cancelled";
  priority: "high" | "medium" | "low";
  project?: string | null;
  assignedAt: string;
  pickedUpAt?: string | null;
  doneAt?: string | null;
  mtime: string;
};

const PRIORITY_DOT: Record<Task["priority"], string> = {
  high: "bg-lab-red",
  medium: "bg-lab-amber",
  low: "bg-muted-foreground/50",
};

function shortDate(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })} ${d.getHours().toString().padStart(2, "0")}:${d
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;
}

export default function TasksWorkspace() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [streamConnected, setStreamConnected] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const es = new EventSource("/api/tasks/stream");
    es.onopen = () => setStreamConnected(true);
    es.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data);
        if (Array.isArray(data.tasks)) setTasks(data.tasks);
      } catch {}
    };
    es.onerror = () => setStreamConnected(false);
    return () => es.close();
  }, []);

  const groups = useMemo(() => {
    const backlog: Task[] = [];
    const inFlight: Task[] = [];
    const done: Task[] = [];
    for (const t of tasks) {
      if (t.status === "pending") backlog.push(t);
      else if (t.status === "in-progress") inFlight.push(t);
      else if (t.status === "done") done.push(t);
      // cancelled tasks are hidden from the kanban
    }
    return { backlog, inFlight, done };
  }, [tasks]);

  async function handleAssign(form: HTMLFormElement) {
    setSubmitting(true);
    setFormError(null);
    const data = new FormData(form);
    const title = (data.get("title") as string)?.trim();
    const body = (data.get("body") as string) ?? "";
    const priority = (data.get("priority") as string) ?? "medium";
    if (!title) {
      setFormError("title is required");
      setSubmitting(false);
      return;
    }
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, priority }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setFormError(err?.error ?? "create failed");
      } else {
        form.reset();
        setShowForm(false);
        // Stream will broadcast the new task; no manual refetch
      }
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "network error");
    } finally {
      setSubmitting(false);
    }
  }

  async function transition(id: string, status: Task["status"]) {
    await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  }

  async function remove(id: string) {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
  }

  return (
    <div>
      {/* Top action bar */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3 text-xs">
          <span className="font-mono text-muted-foreground">
            {tasks.length} total
          </span>
          <span className="font-mono text-muted-foreground/60">·</span>
          <span className="font-mono text-muted-foreground">
            {groups.backlog.length} backlog
          </span>
          <span className="font-mono text-muted-foreground/60">·</span>
          <span className="font-mono text-lab-green">
            {groups.inFlight.length} in flight
          </span>
          <span className="font-mono text-muted-foreground/60">·</span>
          <span className="font-mono text-muted-foreground">
            {groups.done.length} done
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] tracking-wider text-muted-foreground">
            {streamConnected ? (
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-lab-green animate-pixel-blink" />
                WATCHING
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-lab-red" />
                DISCONNECTED
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="px-3 py-1.5 rounded text-xs font-medium bg-lab-green text-primary-foreground hover:opacity-90 transition-opacity"
          >
            {showForm ? "cancel" : "+ assign task"}
          </button>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleAssign(e.currentTarget);
          }}
          className="mb-6 border border-lab-green/40 rounded-md bg-card p-4 flex flex-col gap-3"
        >
          <div className="font-pixel text-[8px] tracking-[0.18em] text-lab-green uppercase">
            Assign Task to Senku
          </div>
          <input
            name="title"
            placeholder="What should Senku do?"
            required
            className="w-full px-3 py-2 rounded bg-background border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:border-lab-green/60 focus:ring-1 focus:ring-lab-green/30"
          />
          <textarea
            name="body"
            rows={3}
            placeholder="Optional details, context, or constraints…"
            className="w-full px-3 py-2 rounded bg-background border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:border-lab-green/60 focus:ring-1 focus:ring-lab-green/30 resize-y"
          />
          <div className="flex items-center justify-between gap-3">
            <select
              name="priority"
              defaultValue="medium"
              className="px-2 py-1.5 rounded bg-background border border-border text-xs focus:outline-none focus:border-lab-green/60"
            >
              <option value="high">high priority</option>
              <option value="medium">medium priority</option>
              <option value="low">low priority</option>
            </select>
            <div className="flex items-center gap-2">
              {formError && (
                <span className="font-mono text-[11px] text-lab-red">
                  {formError}
                </span>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="px-3 py-1.5 rounded text-xs font-medium bg-lab-green text-primary-foreground disabled:opacity-50 hover:opacity-90 transition-opacity"
              >
                {submitting ? "writing…" : "write task file"}
              </button>
            </div>
          </div>
          <div className="font-mono text-[10px] text-muted-foreground/70">
            saves as ~/.openclaw/workspace/tasks/&lt;id&gt;.md
          </div>
        </form>
      )}

      {/* Kanban */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <Column
          label="Backlog"
          count={groups.backlog.length}
          color="muted"
          tasks={groups.backlog}
          renderActions={(t) => (
            <div className="flex items-center gap-1.5">
              <ActionButton onClick={() => transition(t.id, "in-progress")}>
                start
              </ActionButton>
              <ActionButton onClick={() => remove(t.id)} variant="danger">
                ×
              </ActionButton>
            </div>
          )}
          subline={(t) => `assigned ${shortDate(t.assignedAt)}`}
        />
        <Column
          label="In Flight"
          count={groups.inFlight.length}
          color="green"
          tasks={groups.inFlight}
          renderActions={(t) => (
            <ActionButton onClick={() => transition(t.id, "done")}>
              complete
            </ActionButton>
          )}
          subline={(t) =>
            t.pickedUpAt ? `picked up ${shortDate(t.pickedUpAt)}` : ""
          }
        />
        <Column
          label="Done"
          count={groups.done.length}
          color="amber"
          tasks={groups.done}
          subline={(t) => (t.doneAt ? `done ${shortDate(t.doneAt)}` : "")}
        />
      </div>
    </div>
  );
}

type ColumnProps = {
  label: string;
  count: number;
  color: "muted" | "green" | "amber";
  tasks: Task[];
  renderActions?: (t: Task) => React.ReactNode;
  subline?: (t: Task) => string;
};

function Column({
  label,
  count,
  color,
  tasks,
  renderActions,
  subline,
}: ColumnProps) {
  const headColor =
    color === "green"
      ? "text-lab-green"
      : color === "amber"
        ? "text-lab-amber"
        : "text-foreground/70";
  const headDot =
    color === "green"
      ? "bg-lab-green"
      : color === "amber"
        ? "bg-lab-amber"
        : "bg-muted-foreground/40";

  return (
    <div className="flex flex-col gap-2 min-h-[200px]">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={`w-1.5 h-1.5 ${headDot}`} />
          <span
            className={`font-pixel text-[8px] tracking-[0.18em] uppercase ${headColor}`}
          >
            {label}
          </span>
        </div>
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {count}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {tasks.length === 0 ? (
          <div className="border border-dashed border-border rounded-md bg-card/40 px-4 py-6 text-center font-mono text-[11px] text-muted-foreground/70">
            empty
          </div>
        ) : (
          tasks.map((t) => (
            <TaskCard
              key={t.id}
              task={t}
              actions={renderActions?.(t)}
              subline={subline?.(t)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function TaskCard({
  task,
  actions,
  subline,
}: {
  task: Task;
  actions?: React.ReactNode;
  subline?: string;
}) {
  return (
    <div className="border border-border rounded-md bg-card px-3 py-3 hover:border-lab-green/40 transition-colors">
      <div className="flex items-start gap-2">
        <span
          className={`w-1.5 h-1.5 mt-1.5 shrink-0 ${PRIORITY_DOT[task.priority]}`}
          title={`priority: ${task.priority}`}
        />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium text-foreground leading-snug">
            {task.title}
          </div>
          {task.body && (
            <div className="mt-1 text-[12px] text-muted-foreground line-clamp-2">
              {task.body}
            </div>
          )}
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-muted-foreground/70 truncate">
              {subline}
            </span>
            {actions}
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionButton({
  onClick,
  children,
  variant = "default",
}: {
  onClick: () => void;
  children: React.ReactNode;
  variant?: "default" | "danger";
}) {
  const base =
    "px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider transition-colors";
  const tone =
    variant === "danger"
      ? "text-muted-foreground hover:text-lab-red hover:bg-lab-red/10"
      : "text-muted-foreground hover:text-lab-green hover:bg-lab-green/10";
  return (
    <button type="button" onClick={onClick} className={`${base} ${tone}`}>
      {children}
    </button>
  );
}

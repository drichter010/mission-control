import { promises as fs } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { PATHS } from "./workspace";

export type TaskStatus = "pending" | "in-progress" | "done" | "cancelled";
export type TaskPriority = "high" | "medium" | "low";

export type Task = {
  id: string; // filename without .md
  filename: string;
  title: string;
  body: string;
  status: TaskStatus;
  priority: TaskPriority;
  project?: string | null;
  assignedAt: string;
  pickedUpAt?: string | null;
  doneAt?: string | null;
  mtime: string;
};

export type TaskInput = {
  title: string;
  body?: string;
  priority?: TaskPriority;
  project?: string | null;
};

export type TaskUpdate = Partial<{
  status: TaskStatus;
  priority: TaskPriority;
  project: string | null;
  pickedUpAt: string | null;
  doneAt: string | null;
  title: string;
  body: string;
}>;

const TASK_FILE_RX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{6}-[a-z0-9-]+\.md$/;

function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 60) || "task"
  );
}

function pad(n: number, w = 2): string {
  return n.toString().padStart(w, "0");
}

function formatId(d: Date, slug: string): string {
  return (
    `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}` +
    `-${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}` +
    `-${slug}`
  );
}

async function ensureTasksDir(): Promise<void> {
  await fs.mkdir(PATHS.tasksDir, { recursive: true });
}

function parseTaskFile(filename: string, raw: string, mtime: Date): Task | null {
  const { data, content } = matter(raw);
  const id = filename.replace(/\.md$/, "");
  const status = (data.status ?? "pending") as TaskStatus;
  const priority = (data.priority ?? "medium") as TaskPriority;
  if (!data.title || typeof data.title !== "string") return null;
  return {
    id,
    filename,
    title: data.title,
    body: content.trim(),
    status,
    priority,
    project: data.project ?? null,
    assignedAt:
      typeof data.assignedAt === "string"
        ? data.assignedAt
        : mtime.toISOString(),
    pickedUpAt: typeof data.pickedUpAt === "string" ? data.pickedUpAt : null,
    doneAt: typeof data.doneAt === "string" ? data.doneAt : null,
    mtime: mtime.toISOString(),
  };
}

function serializeTask(task: Task): string {
  const fm = {
    title: task.title,
    status: task.status,
    priority: task.priority,
    project: task.project ?? null,
    assignedAt: task.assignedAt,
    pickedUpAt: task.pickedUpAt ?? null,
    doneAt: task.doneAt ?? null,
  };
  return matter.stringify(task.body ?? "", fm);
}

export async function listTasks(): Promise<Task[]> {
  let names: string[];
  try {
    names = await fs.readdir(PATHS.tasksDir);
  } catch {
    return [];
  }
  const taskFiles = names.filter((n) => TASK_FILE_RX.test(n));
  const out: Task[] = [];
  for (const filename of taskFiles) {
    try {
      const full = path.join(PATHS.tasksDir, filename);
      const [raw, stat] = await Promise.all([
        fs.readFile(full, "utf-8"),
        fs.stat(full),
      ]);
      const task = parseTaskFile(filename, raw, stat.mtime);
      if (task) out.push(task);
    } catch {
      // skip unreadable
    }
  }
  // Newest assigned first
  out.sort((a, b) => (b.assignedAt > a.assignedAt ? 1 : -1));
  return out;
}

export async function readTask(id: string): Promise<Task | null> {
  const filename = `${id}.md`;
  if (!TASK_FILE_RX.test(filename)) return null;
  const full = path.join(PATHS.tasksDir, filename);
  try {
    const [raw, stat] = await Promise.all([
      fs.readFile(full, "utf-8"),
      fs.stat(full),
    ]);
    return parseTaskFile(filename, raw, stat.mtime);
  } catch {
    return null;
  }
}

export async function createTask(input: TaskInput): Promise<Task> {
  await ensureTasksDir();
  const now = new Date();
  const slug = slugify(input.title);
  const id = formatId(now, slug);
  const filename = `${id}.md`;
  const task: Task = {
    id,
    filename,
    title: input.title.trim(),
    body: (input.body ?? "").trim(),
    status: "pending",
    priority: input.priority ?? "medium",
    project: input.project ?? null,
    assignedAt: now.toISOString(),
    pickedUpAt: null,
    doneAt: null,
    mtime: now.toISOString(),
  };
  const full = path.join(PATHS.tasksDir, filename);
  await fs.writeFile(full, serializeTask(task), "utf-8");
  return task;
}

export async function updateTask(
  id: string,
  patch: TaskUpdate,
): Promise<Task | null> {
  const existing = await readTask(id);
  if (!existing) return null;

  const merged: Task = {
    ...existing,
    ...patch,
    project: patch.project ?? existing.project ?? null,
    pickedUpAt:
      patch.pickedUpAt !== undefined ? patch.pickedUpAt : existing.pickedUpAt,
    doneAt: patch.doneAt !== undefined ? patch.doneAt : existing.doneAt,
  };

  // Auto-stamp transitions
  if (patch.status === "in-progress" && !merged.pickedUpAt) {
    merged.pickedUpAt = new Date().toISOString();
  }
  if (
    (patch.status === "done" || patch.status === "cancelled") &&
    !merged.doneAt
  ) {
    merged.doneAt = new Date().toISOString();
  }

  const full = path.join(PATHS.tasksDir, existing.filename);
  await fs.writeFile(full, serializeTask(merged), "utf-8");
  merged.mtime = new Date().toISOString();
  return merged;
}

export async function deleteTask(id: string): Promise<boolean> {
  const filename = `${id}.md`;
  if (!TASK_FILE_RX.test(filename)) return false;
  const full = path.join(PATHS.tasksDir, filename);
  try {
    await fs.unlink(full);
    return true;
  } catch {
    return false;
  }
}

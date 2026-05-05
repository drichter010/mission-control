import { promises as fs } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { PATHS } from "./workspace";
import { readTask, type Task } from "./tasks";
import { readDoc, type Doc } from "./docs";
import { readDailyMemory, type MemoryEntry } from "./memory";

export type ProjectStatus = "active" | "queued" | "paused" | "completed";
export type ProjectPriority = "high" | "medium" | "low";

export type ProjectHooksRaw = {
  tasks?: string[];
  docs?: string[];
  memories?: string[];
};

export type Project = {
  slug: string;
  filename: string;
  title: string;
  body: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  created: string;
  hooks: ProjectHooksRaw;
  mtime: string;
};

export type ResolvedHooks = {
  tasks: Array<Task | { id: string; missing: true }>;
  docs: Array<Doc | { id: string; missing: true }>;
  memories: Array<
    | { date: string; words: number; preview: string; mtime: string }
    | { date: string; missing: true }
  >;
};

const PROJECT_FILE_RX = /^[a-z0-9][a-z0-9-]*\.md$/;

export async function listProjects(): Promise<Project[]> {
  let names: string[];
  try {
    names = await fs.readdir(PATHS.projectsDir);
  } catch {
    return [];
  }
  const files = names.filter((n) => PROJECT_FILE_RX.test(n));
  const out: Project[] = [];
  for (const filename of files) {
    try {
      const full = path.join(PATHS.projectsDir, filename);
      const [raw, stat] = await Promise.all([
        fs.readFile(full, "utf-8"),
        fs.stat(full),
      ]);
      const { data, content } = matter(raw);
      const slug = filename.replace(/\.md$/, "");
      out.push({
        slug,
        filename,
        title: typeof data.title === "string" ? data.title : slug,
        body: content.trim(),
        status: (data.status as ProjectStatus) ?? "active",
        priority: (data.priority as ProjectPriority) ?? "medium",
        created:
          typeof data.created === "string" ? data.created : stat.mtime.toISOString(),
        hooks: normalizeHooks(data.hooks),
        mtime: stat.mtime.toISOString(),
      });
    } catch {
      // skip unreadable
    }
  }
  // Active first, then by priority high→low, then created desc
  const priorityOrder: Record<ProjectPriority, number> = {
    high: 0,
    medium: 1,
    low: 2,
  };
  const statusOrder: Record<ProjectStatus, number> = {
    active: 0,
    queued: 1,
    paused: 2,
    completed: 3,
  };
  out.sort((a, b) => {
    if (a.status !== b.status) return statusOrder[a.status] - statusOrder[b.status];
    if (a.priority !== b.priority)
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    return b.created > a.created ? 1 : -1;
  });
  return out;
}

export async function readProject(slug: string): Promise<Project | null> {
  const filename = `${slug}.md`;
  if (!PROJECT_FILE_RX.test(filename)) return null;
  const full = path.join(PATHS.projectsDir, filename);
  try {
    const [raw, stat] = await Promise.all([
      fs.readFile(full, "utf-8"),
      fs.stat(full),
    ]);
    const { data, content } = matter(raw);
    return {
      slug,
      filename,
      title: typeof data.title === "string" ? data.title : slug,
      body: content.trim(),
      status: (data.status as ProjectStatus) ?? "active",
      priority: (data.priority as ProjectPriority) ?? "medium",
      created:
        typeof data.created === "string" ? data.created : stat.mtime.toISOString(),
      hooks: normalizeHooks(data.hooks),
      mtime: stat.mtime.toISOString(),
    };
  } catch {
    return null;
  }
}

/**
 * YAML parsers helpfully turn date-looking strings into Date objects, which
 * breaks our string-based ID lookups. Normalize anything we get into clean
 * string IDs (memory dates as YYYY-MM-DD, task/doc IDs as-is).
 */
function normalizeHooks(raw: unknown): ProjectHooksRaw {
  const obj = (raw as Record<string, unknown>) ?? {};
  const coerce = (v: unknown): string | null => {
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    if (typeof v === "string" && v.length > 0) return v;
    return null;
  };
  const arr = (key: string): string[] =>
    Array.isArray(obj[key])
      ? (obj[key] as unknown[]).map(coerce).filter((s): s is string => s !== null)
      : [];
  return {
    tasks: arr("tasks"),
    docs: arr("docs"),
    memories: arr("memories"),
  };
}

export async function resolveHooks(hooks: ProjectHooksRaw): Promise<ResolvedHooks> {
  const taskResults = await Promise.all(
    (hooks.tasks ?? []).map(async (id) => {
      const t = await readTask(id);
      return t ? t : { id, missing: true as const };
    }),
  );
  const docResults = await Promise.all(
    (hooks.docs ?? []).map(async (id) => {
      const d = await readDoc(id);
      return d ? d : { id, missing: true as const };
    }),
  );
  const memoryResults: ResolvedHooks["memories"] = await Promise.all(
    (hooks.memories ?? []).map(async (date) => {
      const m = await readDailyMemory(date);
      if (!m) return { date, missing: true as const };
      // Extract preview + word count from content directly so we don't need
      // to re-list every memory file just for one entry.
      const lines = m.content.split("\n");
      let preview = "";
      let sawH1 = false;
      for (const raw of lines) {
        const l = raw.trim();
        if (!l) continue;
        if (!sawH1 && l.startsWith("# ")) {
          sawH1 = true;
          continue;
        }
        if (l.startsWith("## ") || (!l.startsWith("#") && !l.startsWith("---"))) {
          preview = l.slice(0, 140);
          break;
        }
      }
      const words = m.content.trim().split(/\s+/).filter(Boolean).length;
      return { date, words, preview, mtime: m.mtime };
    }),
  );
  return { tasks: taskResults, docs: docResults, memories: memoryResults };
}

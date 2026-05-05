import { promises as fs } from "node:fs";
import path from "node:path";
import chokidar from "chokidar";
import { PATHS } from "@/lib/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type HeartbeatPayload = {
  ts: string;
  workspaceRoot: string;
  memory: { dailyFiles: number; latest?: { name: string; mtime: string } };
  longTermMemoryExists: boolean;
  tasksDirExists: boolean;
  projectsDirExists: boolean;
  docsDirExists: boolean;
  draftPresent: boolean;
};

async function exists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function readDailyMemory() {
  try {
    const entries = await fs.readdir(PATHS.memoryDir);
    const dailies = entries
      .filter((n) => /^\d{4}-\d{2}-\d{2}\.md$/.test(n))
      .sort();
    if (dailies.length === 0) return { dailyFiles: 0 };
    const latest = dailies[dailies.length - 1];
    const stat = await fs.stat(path.join(PATHS.memoryDir, latest));
    return {
      dailyFiles: dailies.length,
      latest: { name: latest, mtime: stat.mtime.toISOString() },
    };
  } catch {
    return { dailyFiles: 0 };
  }
}

async function snapshot(): Promise<HeartbeatPayload> {
  const [memory, longTerm, tasks, projects, docs, draft] = await Promise.all([
    readDailyMemory(),
    exists(PATHS.longTermMemory),
    exists(PATHS.tasksDir),
    exists(PATHS.projectsDir),
    exists(PATHS.docsDir),
    exists(path.join(PATHS.root, "mission-control-draft")),
  ]);
  return {
    ts: new Date().toISOString(),
    workspaceRoot: PATHS.root,
    memory,
    longTermMemoryExists: longTerm,
    tasksDirExists: tasks,
    projectsDirExists: projects,
    docsDirExists: docs,
    draftPresent: draft,
  };
}

export async function GET(req: Request) {
  const encoder = new TextEncoder();
  const watchPaths = [PATHS.memoryDir, PATHS.root];
  let watcher: chokidar.FSWatcher | null = null;
  let interval: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream({
    async start(controller) {
      const send = async () => {
        try {
          const payload = await snapshot();
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`),
          );
        } catch {
          // ignore — likely closed
        }
      };

      // initial snapshot
      await send();

      // watch the workspace for changes (memory, top-level dirs)
      watcher = chokidar.watch(watchPaths, {
        ignoreInitial: true,
        depth: 2,
        ignored: [/node_modules/, /\.git/, /mission-control(-draft)?\//],
      });
      const onChange = () => {
        void send();
      };
      watcher.on("add", onChange);
      watcher.on("unlink", onChange);
      watcher.on("addDir", onChange);
      watcher.on("unlinkDir", onChange);
      watcher.on("change", onChange);

      // safety re-emit every 30s in case the watcher misses something
      interval = setInterval(() => {
        void send();
      }, 30_000);

      req.signal.addEventListener("abort", () => {
        if (interval) clearInterval(interval);
        watcher?.close().catch(() => {});
        try {
          controller.close();
        } catch {}
      });
    },
    cancel() {
      if (interval) clearInterval(interval);
      watcher?.close().catch(() => {});
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

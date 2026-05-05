import path from "node:path";
import chokidar from "chokidar";
import { CRON_STORE_PATH, listCronJobs, cronStatus, normalizeJob } from "@/lib/cron";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const encoder = new TextEncoder();
  let watcher: chokidar.FSWatcher | null = null;
  let interval: ReturnType<typeof setInterval> | null = null;
  let inflight = false;
  let pending = false;

  const stream = new ReadableStream({
    async start(controller) {
      const send = async () => {
        if (inflight) {
          pending = true;
          return;
        }
        inflight = true;
        try {
          const [list, status] = await Promise.all([
            listCronJobs(),
            cronStatus(),
          ]);
          const payload = {
            ts: new Date().toISOString(),
            available: list.available && status.available,
            reason: list.available ? status.reason : list.reason,
            status,
            jobs: list.jobs.map(normalizeJob),
          };
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`),
          );
        } catch {
          // ignore
        } finally {
          inflight = false;
          if (pending) {
            pending = false;
            void send();
          }
        }
      };

      await send();

      // Watch the parent directory so we catch jobs.json being created later.
      watcher = chokidar.watch(path.dirname(CRON_STORE_PATH), {
        ignoreInitial: true,
        depth: 1,
      });
      const onChange = () => {
        void send();
      };
      watcher.on("add", onChange);
      watcher.on("change", onChange);
      watcher.on("unlink", onChange);
      watcher.on("addDir", onChange);

      // Safety re-emit (cron CLI is heavy, so longer cadence than other streams)
      interval = setInterval(() => {
        void send();
      }, 15_000);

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

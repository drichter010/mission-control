import chokidar from "chokidar";
import { listDailyMemory, readLongTermMemory } from "@/lib/memory";
import { PATHS } from "@/lib/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const encoder = new TextEncoder();
  let watcher: chokidar.FSWatcher | null = null;
  let interval: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream({
    async start(controller) {
      const send = async () => {
        try {
          const [entries, longTerm] = await Promise.all([
            listDailyMemory(),
            readLongTermMemory(),
          ]);
          const payload = {
            ts: new Date().toISOString(),
            entries,
            longTerm: { exists: longTerm.exists },
          };
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`),
          );
        } catch {
          // ignore
        }
      };

      await send();

      watcher = chokidar.watch(
        [PATHS.memoryDir, PATHS.longTermMemory],
        { ignoreInitial: true, depth: 1 },
      );
      const onChange = () => {
        void send();
      };
      watcher.on("add", onChange);
      watcher.on("unlink", onChange);
      watcher.on("change", onChange);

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

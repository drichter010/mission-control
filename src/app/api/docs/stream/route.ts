import chokidar from "chokidar";
import { listDocs } from "@/lib/docs";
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
          const docs = await listDocs();
          // Strip body to keep payload light; full body fetched per-doc on demand.
          const slim = docs.map((d) => ({
            id: d.id,
            filename: d.filename,
            title: d.title,
            type: d.type,
            project: d.project,
            status: d.status,
            created: d.created,
            mtime: d.mtime,
            words: d.words,
          }));
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                ts: new Date().toISOString(),
                docs: slim,
              })}\n\n`,
            ),
          );
        } catch {}
      };

      await send();

      watcher = chokidar.watch(PATHS.docsDir, {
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

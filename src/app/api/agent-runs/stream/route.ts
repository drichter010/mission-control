import { readRecentAgentRuns } from "@/lib/agent-runs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const encoder = new TextEncoder();
  let interval: ReturnType<typeof setInterval> | null = null;
  let lastSig = "";

  const stream = new ReadableStream({
    async start(controller) {
      const send = (force = false) => {
        try {
          const result = readRecentAgentRuns(20);
          const sig = JSON.stringify({
            n: result.runs.length,
            t: result.totalRows,
            // hash-y signature: latest task + status
            head: result.runs[0]
              ? `${result.runs[0].taskId}:${result.runs[0].status}`
              : "",
          });
          if (!force && sig === lastSig) return;
          lastSig = sig;
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                ts: new Date().toISOString(),
                ...result,
              })}\n\n`,
            ),
          );
        } catch {}
      };

      send(true);

      // Poll the SQLite every 2.5s — chokidar can't reliably watch SQLite WAL
      interval = setInterval(() => send(false), 2500);

      req.signal.addEventListener("abort", () => {
        if (interval) clearInterval(interval);
        try {
          controller.close();
        } catch {}
      });
    },
    cancel() {
      if (interval) clearInterval(interval);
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

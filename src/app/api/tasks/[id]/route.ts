import {
  readTask,
  updateTask,
  deleteTask,
  type TaskStatus,
  type TaskPriority,
} from "@/lib/tasks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const task = await readTask(id);
  if (!task) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json({ task });
}

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }
  const obj = body as Record<string, unknown>;
  const patch: Parameters<typeof updateTask>[1] = {};
  if (
    typeof obj.status === "string" &&
    ["pending", "in-progress", "done", "cancelled"].includes(obj.status)
  ) {
    patch.status = obj.status as TaskStatus;
  }
  if (
    typeof obj.priority === "string" &&
    ["high", "medium", "low"].includes(obj.priority)
  ) {
    patch.priority = obj.priority as TaskPriority;
  }
  if (typeof obj.title === "string" && obj.title.trim().length > 0) {
    patch.title = obj.title.trim();
  }
  if (typeof obj.body === "string") patch.body = obj.body;
  if (typeof obj.project === "string" || obj.project === null) {
    patch.project = obj.project as string | null;
  }
  const task = await updateTask(id, patch);
  if (!task) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json({ task });
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const ok = await deleteTask(id);
  if (!ok) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json({ ok: true });
}

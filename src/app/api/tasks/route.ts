import { listTasks, createTask, type TaskPriority } from "@/lib/tasks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const tasks = await listTasks();
  return Response.json({ tasks });
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }
  const obj = body as Record<string, unknown>;
  const title = typeof obj.title === "string" ? obj.title.trim() : "";
  if (!title) {
    return Response.json({ error: "title_required" }, { status: 400 });
  }
  const priority = (
    ["high", "medium", "low"].includes(obj.priority as string)
      ? obj.priority
      : "medium"
  ) as TaskPriority;
  const taskBody = typeof obj.body === "string" ? obj.body : "";
  const project = typeof obj.project === "string" ? obj.project : null;

  const task = await createTask({ title, body: taskBody, priority, project });
  return Response.json({ task }, { status: 201 });
}

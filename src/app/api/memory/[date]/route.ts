import { readDailyMemory } from "@/lib/memory";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ date: string }> },
) {
  const { date } = await ctx.params;
  const entry = await readDailyMemory(date);
  if (!entry) {
    return Response.json({ error: "not_found", date }, { status: 404 });
  }
  return Response.json({ date, ...entry });
}

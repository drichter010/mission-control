import { listDailyMemory } from "@/lib/memory";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const entries = await listDailyMemory();
  return Response.json({ entries });
}

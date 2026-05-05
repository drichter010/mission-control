import { readLongTermMemory } from "@/lib/memory";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const result = await readLongTermMemory();
  return Response.json(result);
}

import { readDoc } from "@/lib/docs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const doc = await readDoc(id);
  if (!doc) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json({ doc });
}

import { listDocs } from "@/lib/docs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q");
  if (q && q.trim().length > 0) {
    const { searchDocs } = await import("@/lib/docs");
    const result = await searchDocs(q);
    return Response.json({ query: q, ...result });
  }
  const docs = await listDocs();
  return Response.json({ docs });
}

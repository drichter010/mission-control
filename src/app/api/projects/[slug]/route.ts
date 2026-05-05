import { readProject, resolveHooks } from "@/lib/projects";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ slug: string }> },
) {
  const { slug } = await ctx.params;
  const project = await readProject(slug);
  if (!project) {
    return Response.json({ error: "not_found", slug }, { status: 404 });
  }
  const hooks = await resolveHooks(project.hooks);
  return Response.json({ project, hooks });
}

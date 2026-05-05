import { readTeam } from "@/lib/team";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const team = await readTeam();
  if (!team) {
    return Response.json(
      { error: "team_json_missing", path: "workspace/team.json" },
      { status: 404 },
    );
  }
  return Response.json({ team });
}

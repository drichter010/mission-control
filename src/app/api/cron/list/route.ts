import { listCronJobs, cronStatus, normalizeJob } from "@/lib/cron";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const [list, status] = await Promise.all([listCronJobs(), cronStatus()]);
  return Response.json({
    ts: new Date().toISOString(),
    available: list.available && status.available,
    reason: list.available ? status.reason : list.reason,
    status,
    jobs: list.jobs.map(normalizeJob),
  });
}

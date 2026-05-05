import { spawn } from "node:child_process";
import path from "node:path";
import os from "node:os";

export type CronJobRaw = Record<string, unknown>;

export type CronListResult = {
  available: boolean;
  reason?: string;
  total?: number;
  jobs: CronJobRaw[];
};

export type CronStatus = {
  available: boolean;
  reason?: string;
  enabled?: boolean;
  storePath?: string;
  jobs?: number;
  nextWakeAtMs?: number | null;
};

export const CRON_STORE_PATH = path.join(
  os.homedir(),
  ".openclaw",
  "cron",
  "jobs.json",
);

const OPENCLAW_BINARY = "/opt/homebrew/bin/openclaw";

function runOpenclaw(
  args: string[],
  timeoutMs = 8_000,
): Promise<{ ok: true; stdout: string } | { ok: false; reason: string }> {
  return new Promise((resolve) => {
    let settled = false;
    const child = spawn(OPENCLAW_BINARY, args, {
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      try {
        child.kill("SIGKILL");
      } catch {}
      resolve({ ok: false, reason: `timeout after ${timeoutMs}ms` });
    }, timeoutMs);

    child.stdout.on("data", (b) => {
      stdout += b.toString();
    });
    child.stderr.on("data", (b) => {
      stderr += b.toString();
    });
    child.on("error", (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ ok: false, reason: err.message });
    });
    child.on("close", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (code === 0) {
        resolve({ ok: true, stdout });
      } else {
        const trimmed = (stderr || stdout).trim().slice(0, 240);
        resolve({
          ok: false,
          reason: trimmed
            ? `openclaw exited ${code}: ${trimmed}`
            : `openclaw exited ${code}`,
        });
      }
    });
  });
}

export async function listCronJobs(): Promise<CronListResult> {
  const res = await runOpenclaw(["cron", "list", "--all", "--json"]);
  if (!res.ok) {
    return { available: false, reason: res.reason, jobs: [] };
  }
  try {
    const parsed = JSON.parse(res.stdout) as {
      jobs?: CronJobRaw[];
      total?: number;
    };
    return {
      available: true,
      total: parsed.total ?? parsed.jobs?.length ?? 0,
      jobs: parsed.jobs ?? [],
    };
  } catch (e) {
    return {
      available: false,
      reason: `couldn't parse cron list JSON: ${e instanceof Error ? e.message : "unknown"}`,
      jobs: [],
    };
  }
}

export async function cronStatus(): Promise<CronStatus> {
  const res = await runOpenclaw(["cron", "status", "--json"]);
  if (!res.ok) return { available: false, reason: res.reason };
  try {
    const parsed = JSON.parse(res.stdout) as {
      enabled?: boolean;
      storePath?: string;
      jobs?: number;
      nextWakeAtMs?: number | null;
    };
    return { available: true, ...parsed };
  } catch (e) {
    return {
      available: false,
      reason: `couldn't parse cron status JSON: ${e instanceof Error ? e.message : "unknown"}`,
    };
  }
}

/**
 * Normalize a raw cron job into a UI-friendly shape, defending against
 * unknown field names. Real shape will be filled in once a job is added —
 * this layer keeps the UI from breaking before then.
 */
export type NormalizedJob = {
  id: string;
  name: string;
  description: string | null;
  cron: string | null;
  every: string | null;
  at: string | null;
  tz: string | null;
  enabled: boolean;
  agent: string | null;
  channel: string | null;
  to: string | null;
  nextRunAt: string | null;
  lastRunAt: string | null;
  kind: "daily" | "hourly" | "recurring" | "one-shot" | "interval" | "unknown";
  raw: CronJobRaw;
};

function pickString(o: CronJobRaw, ...keys: string[]): string | null {
  for (const k of keys) {
    const v = o[k];
    if (typeof v === "string" && v.length > 0) return v;
  }
  return null;
}
function pickBool(o: CronJobRaw, ...keys: string[]): boolean | null {
  for (const k of keys) {
    const v = o[k];
    if (typeof v === "boolean") return v;
  }
  return null;
}
function pickIso(o: CronJobRaw, ...keys: string[]): string | null {
  for (const k of keys) {
    const v = o[k];
    if (typeof v === "string" && v.length > 0) return v;
    if (typeof v === "number" && v > 0) return new Date(v).toISOString();
  }
  return null;
}

function inferKind(cron: string | null, every: string | null, at: string | null): NormalizedJob["kind"] {
  if (at) return "one-shot";
  if (every) return "interval";
  if (!cron) return "unknown";
  // 5-field cron: minute hour dom month dow
  const parts = cron.trim().split(/\s+/);
  if (parts.length >= 5) {
    const [minute, hour] = parts;
    if (minute !== "*" && hour !== "*") return "daily";
    if (hour === "*" && minute !== "*") return "hourly";
  }
  return "recurring";
}

export function normalizeJob(raw: CronJobRaw): NormalizedJob {
  const cron = pickString(raw, "cron", "expression", "cronExpression");
  const every = pickString(raw, "every", "interval");
  const at = pickIso(raw, "at", "runAt", "runAtMs", "runAtIso");
  return {
    id: pickString(raw, "id", "jobId") ?? "(unknown)",
    name: pickString(raw, "name", "label", "title") ?? pickString(raw, "id") ?? "(unnamed)",
    description: pickString(raw, "description", "desc"),
    cron,
    every,
    at,
    tz: pickString(raw, "tz", "timezone"),
    enabled: pickBool(raw, "enabled") ?? true,
    agent: pickString(raw, "agent", "agentId"),
    channel: pickString(raw, "channel"),
    to: pickString(raw, "to", "destination"),
    nextRunAt: pickIso(raw, "nextRunAt", "nextAt", "nextRunMs", "nextWakeAtMs"),
    lastRunAt: pickIso(raw, "lastRunAt", "lastAt", "lastRunMs"),
    kind: inferKind(cron, every, at),
    raw,
  };
}

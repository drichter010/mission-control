import { existsSync } from "node:fs";
import Database from "better-sqlite3";
import { PATHS } from "./workspace";

export type AgentRun = {
  taskId: string;
  taskKind: string | null;
  label: string | null;
  task: string;
  status: string;
  createdAt: string;
  startedAt: string | null;
  endedAt: string | null;
  terminalOutcome: string | null;
  terminalSummary: string | null;
  durationMs: number | null;
};

type Row = {
  task_id: string;
  task_kind: string | null;
  label: string | null;
  task: string;
  status: string;
  created_at: number;
  started_at: number | null;
  ended_at: number | null;
  terminal_outcome: string | null;
  terminal_summary: string | null;
};

function epochToISO(ms: number | null | undefined): string | null {
  if (!ms) return null;
  return new Date(ms).toISOString();
}

export type AgentRunsResult = {
  available: boolean; // is the SQLite file present + readable
  totalRows: number;
  runs: AgentRun[];
};

export function readRecentAgentRuns(limit = 20): AgentRunsResult {
  if (!existsSync(PATHS.taskRunsDb)) {
    return { available: false, totalRows: 0, runs: [] };
  }
  let db: Database.Database | null = null;
  try {
    db = new Database(PATHS.taskRunsDb, {
      readonly: true,
      fileMustExist: true,
    });
    const total = db.prepare("SELECT COUNT(*) AS c FROM task_runs").get() as {
      c: number;
    };
    const stmt = db.prepare(
      `SELECT task_id, task_kind, label, task, status,
              created_at, started_at, ended_at,
              terminal_outcome, terminal_summary
         FROM task_runs
         ORDER BY COALESCE(last_event_at, created_at) DESC
         LIMIT ?`,
    );
    const rows = stmt.all(limit) as Row[];
    const runs: AgentRun[] = rows.map((r) => {
      const startedISO = epochToISO(r.started_at);
      const endedISO = epochToISO(r.ended_at);
      const startedAt = r.started_at;
      const endedAt = r.ended_at;
      const durationMs =
        startedAt && endedAt ? Math.max(0, endedAt - startedAt) : null;
      return {
        taskId: r.task_id,
        taskKind: r.task_kind,
        label: r.label,
        task: r.task,
        status: r.status,
        createdAt: epochToISO(r.created_at) ?? new Date().toISOString(),
        startedAt: startedISO,
        endedAt: endedISO,
        terminalOutcome: r.terminal_outcome,
        terminalSummary: r.terminal_summary,
        durationMs,
      };
    });
    return { available: true, totalRows: total.c, runs };
  } catch {
    return { available: false, totalRows: 0, runs: [] };
  } finally {
    db?.close();
  }
}

import os from "node:os";
import path from "node:path";

/**
 * Single source of truth for OpenClaw paths.
 * Mission Control reads from these — never invents files outside them.
 */

export const OPENCLAW_ROOT = path.join(os.homedir(), ".openclaw");
export const WORKSPACE_ROOT = path.join(OPENCLAW_ROOT, "workspace");

export const PATHS = {
  root: WORKSPACE_ROOT,
  memoryDir: path.join(WORKSPACE_ROOT, "memory"),
  longTermMemory: path.join(WORKSPACE_ROOT, "MEMORY.md"),
  user: path.join(WORKSPACE_ROOT, "USER.md"),
  agents: path.join(WORKSPACE_ROOT, "AGENTS.md"),
  identity: path.join(WORKSPACE_ROOT, "IDENTITY.md"),
  soul: path.join(WORKSPACE_ROOT, "SOUL.md"),
  tools: path.join(WORKSPACE_ROOT, "TOOLS.md"),
  heartbeat: path.join(WORKSPACE_ROOT, "HEARTBEAT.md"),
  // proposed paths — created lazily as the agent + UI use them
  tasksDir: path.join(WORKSPACE_ROOT, "tasks"),
  projectsDir: path.join(WORKSPACE_ROOT, "projects"),
  docsDir: path.join(WORKSPACE_ROOT, "docs"),
  // openclaw-runtime DBs (outside workspace)
  taskRunsDb: path.join(OPENCLAW_ROOT, "tasks", "runs.sqlite"),
  flowsDb: path.join(OPENCLAW_ROOT, "flows", "registry.sqlite"),
  gatewayLog: path.join(OPENCLAW_ROOT, "logs", "gateway.log"),
};

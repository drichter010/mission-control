import { promises as fs } from "node:fs";
import path from "node:path";
import { WORKSPACE_ROOT } from "./workspace";

export type Founder = {
  name: string;
  role: string;
  type: "human";
  timezone: string;
  since: string;
  blurb: string;
};

export type ChiefOfStaff = {
  id: string;
  name: string;
  role: string;
  type: "ai";
  model: string;
  since: string;
  status: "online" | "idle" | "offline";
  creature: string;
  files: string[];
  blurb: string;
  currentRole: string;
};

export type Department = {
  id: string;
  name: string;
  domain: string;
  status: "planned" | "active" | "paused";
  blurb: string;
};

export type Team = {
  mission: string;
  founder: Founder;
  chiefOfStaff: ChiefOfStaff;
  departments: Department[];
};

const TEAM_PATH = path.join(WORKSPACE_ROOT, "team.json");

export async function readTeam(): Promise<Team | null> {
  try {
    const raw = await fs.readFile(TEAM_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Team;
    return parsed;
  } catch {
    return null;
  }
}

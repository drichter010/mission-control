import { promises as fs } from "node:fs";
import path from "node:path";
import { PATHS } from "./workspace";

export type MemoryEntry = {
  date: string; // YYYY-MM-DD (filename without .md)
  filename: string;
  words: number;
  preview: string;
  mtime: string;
};

const DAILY_RX = /^(\d{4}-\d{2}-\d{2})\.md$/;

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * First "interesting" line — skip the H1 (typically the date),
 * return the first H2 or first non-blank prose line.
 */
function firstInterestingLine(text: string): string {
  const lines = text.split("\n");
  let sawH1 = false;
  for (const raw of lines) {
    const l = raw.trim();
    if (!l) continue;
    if (!sawH1 && l.startsWith("# ")) {
      sawH1 = true;
      continue;
    }
    if (l.startsWith("## ") || l.startsWith("### ")) return l;
    if (!l.startsWith("#") && !l.startsWith("---")) return l;
  }
  return "";
}

export async function listDailyMemory(): Promise<MemoryEntry[]> {
  let names: string[];
  try {
    names = await fs.readdir(PATHS.memoryDir);
  } catch {
    return [];
  }
  const dailies = names.filter((n) => DAILY_RX.test(n)).sort().reverse(); // newest first

  const entries: MemoryEntry[] = [];
  for (const filename of dailies) {
    const full = path.join(PATHS.memoryDir, filename);
    try {
      const [content, stat] = await Promise.all([
        fs.readFile(full, "utf-8"),
        fs.stat(full),
      ]);
      const date = filename.replace(/\.md$/, "");
      entries.push({
        date,
        filename,
        words: countWords(content),
        preview: firstInterestingLine(content).slice(0, 140),
        mtime: stat.mtime.toISOString(),
      });
    } catch {
      // skip unreadable file
    }
  }
  return entries;
}

export async function readDailyMemory(
  date: string,
): Promise<{ content: string; mtime: string } | null> {
  if (!DAILY_RX.test(`${date}.md`)) return null;
  const full = path.join(PATHS.memoryDir, `${date}.md`);
  try {
    const [content, stat] = await Promise.all([
      fs.readFile(full, "utf-8"),
      fs.stat(full),
    ]);
    return { content, mtime: stat.mtime.toISOString() };
  } catch {
    return null;
  }
}

export async function readLongTermMemory(): Promise<
  { content: string; mtime: string; exists: true } | { exists: false }
> {
  try {
    const [content, stat] = await Promise.all([
      fs.readFile(PATHS.longTermMemory, "utf-8"),
      fs.stat(PATHS.longTermMemory),
    ]);
    return { content, mtime: stat.mtime.toISOString(), exists: true };
  } catch {
    return { exists: false };
  }
}

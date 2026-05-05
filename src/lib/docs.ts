import { promises as fs } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { PATHS } from "./workspace";

export type Doc = {
  id: string;
  filename: string;
  title: string;
  type: string | null;
  project: string | null;
  status: string | null;
  created: string;
  body: string;
  mtime: string;
  words: number;
};

const DOC_FILE_RX = /^\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.md$/;

function countWords(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

export async function listDocs(): Promise<Doc[]> {
  let names: string[];
  try {
    names = await fs.readdir(PATHS.docsDir);
  } catch {
    return [];
  }
  const files = names.filter((n) => DOC_FILE_RX.test(n)).sort().reverse();
  const out: Doc[] = [];
  for (const filename of files) {
    try {
      const doc = await readDoc(filename.replace(/\.md$/, ""));
      if (doc) out.push(doc);
    } catch {
      // skip
    }
  }
  return out;
}

export async function readDoc(id: string): Promise<Doc | null> {
  const filename = `${id}.md`;
  if (!DOC_FILE_RX.test(filename)) return null;
  const full = path.join(PATHS.docsDir, filename);
  try {
    const [raw, stat] = await Promise.all([
      fs.readFile(full, "utf-8"),
      fs.stat(full),
    ]);
    const { data, content } = matter(raw);
    return {
      id,
      filename,
      title: typeof data.title === "string" ? data.title : id,
      type: typeof data.type === "string" ? data.type : null,
      project: typeof data.project === "string" ? data.project : null,
      status: typeof data.status === "string" ? data.status : null,
      created:
        typeof data.created === "string" ? data.created : stat.mtime.toISOString(),
      body: content.trim(),
      mtime: stat.mtime.toISOString(),
      words: countWords(content),
    };
  } catch {
    return null;
  }
}

export async function searchDocs(query: string): Promise<{
  docs: Doc[];
  matches: Record<string, string[]>; // docId → up to 3 line snippets that match
}> {
  const q = query.trim();
  if (!q) return { docs: [], matches: {} };
  const lowered = q.toLowerCase();

  const all = await listDocs();
  const docs: Doc[] = [];
  const matches: Record<string, string[]> = {};

  for (const doc of all) {
    const titleMatch = doc.title.toLowerCase().includes(lowered);
    const bodyLower = doc.body.toLowerCase();
    const bodyMatch = bodyLower.includes(lowered);
    if (!titleMatch && !bodyMatch) continue;
    docs.push(doc);
    if (bodyMatch) {
      const lines = doc.body.split("\n");
      const hits: string[] = [];
      for (const line of lines) {
        if (line.toLowerCase().includes(lowered)) {
          const trimmed = line.trim();
          if (trimmed.length > 0) hits.push(trimmed.slice(0, 200));
          if (hits.length >= 3) break;
        }
      }
      if (hits.length > 0) matches[doc.id] = hits;
    }
  }
  return { docs, matches };
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type ProjectDetailPayload = {
  project: {
    slug: string;
    title: string;
    status: "active" | "queued" | "paused" | "completed";
    priority: "high" | "medium" | "low";
    body: string;
    created: string;
    hooks: { tasks: string[]; docs: string[]; memories: string[] };
  };
  hooks: {
    tasks: Array<
      | {
          id: string;
          title: string;
          status: string;
          priority: string;
        }
      | { id: string; missing: true }
    >;
    docs: Array<
      | {
          id: string;
          title: string;
          type: string | null;
          status: string | null;
          created: string;
        }
      | { id: string; missing: true }
    >;
    memories: Array<
      | { date: string; words: number; preview: string; mtime: string }
      | { date: string; missing: true }
    >;
  };
};

export default function ProjectDetail({ slug }: { slug: string }) {
  const [data, setData] = useState<ProjectDetailPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/projects/${slug}`)
      .then((r) =>
        r.ok ? r.json() : r.json().then((e) => Promise.reject(e?.error ?? "err")),
      )
      .then((d) => {
        if (cancelled) return;
        setData(d);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(typeof e === "string" ? e : "load failed");
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (error) {
    return (
      <div className="border border-lab-red/40 rounded-md bg-lab-red/5 px-5 py-4 font-mono text-sm text-lab-red">
        could not load project: {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="border border-border rounded-md bg-card p-6 font-mono text-sm text-muted-foreground">
        ▮ loading…
      </div>
    );
  }

  const { project, hooks } = data;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/projects"
          className="font-mono text-[11px] text-muted-foreground hover:text-lab-green transition-colors"
        >
          ← All projects
        </Link>
      </div>

      {/* Body */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4">
        <div className="border border-border rounded-md bg-card overflow-hidden">
          <article className="px-6 py-5 prose-lab">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {project.body}
            </ReactMarkdown>
          </article>
        </div>

        <aside className="flex flex-col gap-4">
          {/* Hooked tasks */}
          <div className="border border-border rounded-md bg-card overflow-hidden">
            <div className="px-3 py-2 border-b border-border bg-secondary/40">
              <span className="font-pixel text-[7px] tracking-[0.18em] text-foreground/80">
                TASKS · {hooks.tasks.length}
              </span>
            </div>
            <div className="divide-y divide-border">
              {hooks.tasks.length === 0 ? (
                <div className="px-3 py-3 font-mono text-[11px] text-muted-foreground">
                  no tasks pinned
                </div>
              ) : (
                hooks.tasks.map((t) => {
                  if ("missing" in t) {
                    return (
                      <div
                        key={t.id}
                        className="px-3 py-2 font-mono text-[11px] text-lab-red"
                      >
                        ✗ {t.id} (missing)
                      </div>
                    );
                  }
                  return (
                    <div key={t.id} className="px-3 py-2">
                      <div className="text-xs text-foreground truncate">
                        {t.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-muted-foreground">
                        <span>{t.status}</span>
                        <span className="text-muted-foreground/50">·</span>
                        <span>{t.priority}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Hooked docs */}
          <div className="border border-border rounded-md bg-card overflow-hidden">
            <div className="px-3 py-2 border-b border-border bg-secondary/40">
              <span className="font-pixel text-[7px] tracking-[0.18em] text-foreground/80">
                DOCS · {hooks.docs.length}
              </span>
            </div>
            <div className="divide-y divide-border">
              {hooks.docs.length === 0 ? (
                <div className="px-3 py-3 font-mono text-[11px] text-muted-foreground">
                  no docs pinned
                </div>
              ) : (
                hooks.docs.map((d) =>
                  "missing" in d ? (
                    <div
                      key={d.id}
                      className="px-3 py-2 font-mono text-[11px] text-lab-red"
                    >
                      ✗ {d.id} (missing)
                    </div>
                  ) : (
                    <Link
                      key={d.id}
                      href={`/docs/${d.id}`}
                      className="block px-3 py-2 hover:bg-secondary/40 transition-colors"
                    >
                      <div className="text-xs text-foreground truncate">
                        {d.title}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                        {d.type ?? "doc"}
                        {d.status ? ` · ${d.status}` : ""}
                      </div>
                    </Link>
                  ),
                )
              )}
            </div>
          </div>

          {/* Hooked memories */}
          <div className="border border-border rounded-md bg-card overflow-hidden">
            <div className="px-3 py-2 border-b border-border bg-secondary/40">
              <span className="font-pixel text-[7px] tracking-[0.18em] text-foreground/80">
                MEMORY · {hooks.memories.length}
              </span>
            </div>
            <div className="divide-y divide-border">
              {hooks.memories.length === 0 ? (
                <div className="px-3 py-3 font-mono text-[11px] text-muted-foreground">
                  no memories pinned
                </div>
              ) : (
                hooks.memories.map((m) =>
                  "missing" in m ? (
                    <div
                      key={m.date}
                      className="px-3 py-2 font-mono text-[11px] text-lab-red"
                    >
                      ✗ {m.date} (missing)
                    </div>
                  ) : (
                    <Link
                      key={m.date}
                      href={`/memory`}
                      className="block px-3 py-2 hover:bg-secondary/40 transition-colors"
                    >
                      <div className="font-mono text-xs text-foreground">
                        {m.date}
                      </div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground line-clamp-2">
                        {m.preview}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-muted-foreground/70 tabular-nums">
                        {m.words.toLocaleString()} words
                      </div>
                    </Link>
                  ),
                )
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

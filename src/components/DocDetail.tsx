"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Doc = {
  id: string;
  title: string;
  type: string | null;
  project: string | null;
  status: string | null;
  created: string;
  body: string;
  mtime: string;
  words: number;
};

export default function DocDetail({ id }: { id: string }) {
  const [doc, setDoc] = useState<Doc | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/docs/${id}`)
      .then((r) =>
        r.ok ? r.json() : r.json().then((e) => Promise.reject(e?.error ?? "err")),
      )
      .then((d) => {
        if (cancelled) return;
        setDoc(d.doc);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(typeof e === "string" ? e : "load failed");
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <div className="border border-lab-red/40 rounded-md bg-lab-red/5 px-5 py-4 font-mono text-sm text-lab-red">
        could not load doc: {error}
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="border border-border rounded-md bg-card p-6 font-mono text-sm text-muted-foreground">
        ▮ loading…
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/docs"
        className="font-mono text-[11px] text-muted-foreground hover:text-lab-green transition-colors"
      >
        ← All docs
      </Link>

      {/* Meta strip */}
      <div className="flex items-center gap-3 flex-wrap font-mono text-[11px] text-muted-foreground border-b border-border pb-3">
        {doc.type && (
          <span className="font-pixel text-[7px] tracking-wider text-foreground/80 uppercase">
            {doc.type}
          </span>
        )}
        <span className="tabular-nums">{doc.created.slice(0, 10)}</span>
        <span className="text-muted-foreground/50">·</span>
        <span className="tabular-nums">{doc.words.toLocaleString()} words</span>
        {doc.status && (
          <>
            <span className="text-muted-foreground/50">·</span>
            <span>status: {doc.status}</span>
          </>
        )}
        {doc.project && (
          <>
            <span className="text-muted-foreground/50">·</span>
            <Link
              href={`/projects/${doc.project}`}
              className="hover:text-lab-green"
            >
              project: {doc.project}
            </Link>
          </>
        )}
      </div>

      {/* Body */}
      <div className="border border-border rounded-md bg-card overflow-hidden">
        <article className="px-6 py-5 prose-lab">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{doc.body}</ReactMarkdown>
        </article>
      </div>
    </div>
  );
}

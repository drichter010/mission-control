"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type DocSlim = {
  id: string;
  title: string;
  type: string | null;
  project: string | null;
  status: string | null;
  created: string;
  mtime: string;
  words: number;
};

type SearchResp = {
  query: string;
  docs: DocSlim[];
  matches: Record<string, string[]>;
};

const TYPE_DOT: Record<string, string> = {
  brief: "bg-lab-amber",
  memo: "bg-lab-green",
  script: "bg-primary",
  framework: "bg-lab-amber",
  default: "bg-muted-foreground/40",
};

function shortDate(iso: string): string {
  return iso.slice(0, 10);
}

export default function DocsWorkspace() {
  const [docs, setDocs] = useState<DocSlim[] | null>(null);
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResp | null>(null);
  const [searching, setSearching] = useState(false);
  const [streamConnected, setStreamConnected] = useState(false);

  // Live list via SSE
  useEffect(() => {
    const es = new EventSource("/api/docs/stream");
    es.onopen = () => setStreamConnected(true);
    es.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data);
        if (Array.isArray(data.docs)) setDocs(data.docs);
      } catch {}
    };
    es.onerror = () => setStreamConnected(false);
    return () => es.close();
  }, []);

  // Debounced search
  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setSearchResults(null);
      return;
    }
    setSearching(true);
    const handle = setTimeout(() => {
      fetch(`/api/docs?q=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then((d) => setSearchResults(d))
        .catch(() => setSearchResults(null))
        .finally(() => setSearching(false));
    }, 250);
    return () => clearTimeout(handle);
  }, [query]);

  const visible: DocSlim[] = useMemo(() => {
    if (searchResults) return searchResults.docs;
    return docs ?? [];
  }, [searchResults, docs]);

  if (!docs) {
    return (
      <div className="border border-border rounded-md bg-card p-6 font-mono text-sm text-muted-foreground">
        ▮ loading docs…
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="search titles + body…"
          className="flex-1 px-3 py-2 rounded bg-card border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:border-lab-green/50 focus:ring-1 focus:ring-lab-green/30"
        />
        <span className="font-mono text-[10px] tracking-wider text-muted-foreground">
          {searching ? (
            <span className="text-lab-amber">searching…</span>
          ) : streamConnected ? (
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-lab-green animate-pixel-blink" />
              WATCHING
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-lab-red" />
              DISCONNECTED
            </span>
          )}
        </span>
      </div>

      {visible.length === 0 && !searchResults ? (
        <EmptyDocs />
      ) : visible.length === 0 ? (
        <div className="border border-border rounded-md bg-card px-5 py-8 text-center text-sm text-muted-foreground">
          no docs match &ldquo;{query}&rdquo;
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {visible.map((doc) => {
            const dot = TYPE_DOT[doc.type ?? "default"] ?? TYPE_DOT.default;
            const matches = searchResults?.matches[doc.id] ?? [];
            return (
              <Link
                key={doc.id}
                href={`/docs/${doc.id}`}
                className="border border-border rounded-md bg-card px-5 py-4 hover:border-lab-green/40 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <span className={`w-1.5 h-1.5 mt-2 shrink-0 ${dot}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      {doc.type && (
                        <span className="font-pixel text-[7px] tracking-wider text-muted-foreground uppercase">
                          {doc.type}
                        </span>
                      )}
                      <span className="text-sm font-medium text-foreground">
                        {doc.title}
                      </span>
                      {doc.status && (
                        <span className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                          {doc.status}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-3 font-mono text-[10px] text-muted-foreground">
                      <span>{shortDate(doc.created)}</span>
                      <span className="text-muted-foreground/50">·</span>
                      <span className="tabular-nums">
                        {doc.words.toLocaleString()} words
                      </span>
                      {doc.project && (
                        <>
                          <span className="text-muted-foreground/50">·</span>
                          <span>project: {doc.project}</span>
                        </>
                      )}
                    </div>
                    {matches.length > 0 && (
                      <div className="mt-2 flex flex-col gap-1">
                        {matches.map((m, i) => (
                          <div
                            key={i}
                            className="font-mono text-[11px] text-muted-foreground bg-background/40 border border-border rounded px-2 py-1 truncate"
                          >
                            {m}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground/60">→</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function EmptyDocs() {
  return (
    <div className="border border-border rounded-md bg-card overflow-hidden">
      <div className="chalk-formulas px-8 py-12 flex flex-col items-center text-center">
        <h3 className="text-base font-medium text-foreground">
          No docs yet.
        </h3>
        <p className="mt-2 text-sm text-muted-foreground max-w-md">
          When Senku writes briefs, memos, scripts, or content into{" "}
          <span className="font-mono text-foreground/80">workspace/docs/</span>,
          they appear here. File pattern:{" "}
          <span className="font-mono text-foreground/80">
            YYYY-MM-DD-&lt;slug&gt;.md
          </span>{" "}
          with frontmatter.
        </p>
      </div>
    </div>
  );
}

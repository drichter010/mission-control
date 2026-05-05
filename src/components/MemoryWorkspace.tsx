"use client";

import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type MemoryEntry = {
  date: string;
  filename: string;
  words: number;
  preview: string;
  mtime: string;
};

type Tab = "daily" | "long-term";

type LongTerm =
  | { exists: true; content: string; mtime: string }
  | { exists: false };

export default function MemoryWorkspace() {
  const [tab, setTab] = useState<Tab>("daily");
  const [entries, setEntries] = useState<MemoryEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedContent, setSelectedContent] = useState<string | null>(null);
  const [longTerm, setLongTerm] = useState<LongTerm | null>(null);
  const [query, setQuery] = useState("");
  const [streamConnected, setStreamConnected] = useState(false);

  // Subscribe to live updates
  useEffect(() => {
    const es = new EventSource("/api/memory/stream");
    es.onopen = () => setStreamConnected(true);
    es.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data);
        if (Array.isArray(data.entries)) {
          setEntries(data.entries);
          setSelectedDate((cur) => {
            if (cur && data.entries.some((e: MemoryEntry) => e.date === cur)) {
              return cur;
            }
            return data.entries[0]?.date ?? null;
          });
        }
      } catch {}
    };
    es.onerror = () => setStreamConnected(false);
    return () => es.close();
  }, []);

  // Fetch selected entry content
  useEffect(() => {
    if (!selectedDate) {
      setSelectedContent(null);
      return;
    }
    let cancelled = false;
    fetch(`/api/memory/${selectedDate}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled) return;
        setSelectedContent(data?.content ?? null);
      })
      .catch(() => {
        if (!cancelled) setSelectedContent(null);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  // Fetch long-term memory when tab opens
  useEffect(() => {
    if (tab !== "long-term") return;
    fetch("/api/memory/long-term")
      .then((r) => r.json())
      .then((data) => setLongTerm(data))
      .catch(() => setLongTerm({ exists: false }));
  }, [tab]);

  const filtered = useMemo(() => {
    if (!query.trim()) return entries;
    const q = query.toLowerCase();
    return entries.filter(
      (e) =>
        e.date.includes(q) ||
        e.preview.toLowerCase().includes(q) ||
        e.filename.toLowerCase().includes(q),
    );
  }, [entries, query]);

  return (
    <div>
      {/* Tabs */}
      <div className="flex items-center gap-2 mb-5">
        <button
          type="button"
          onClick={() => setTab("daily")}
          className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
            tab === "daily"
              ? "bg-lab-green text-primary-foreground"
              : "bg-secondary text-foreground/70 hover:text-foreground"
          }`}
        >
          Daily Log
          <span className="ml-1.5 font-mono text-[10px] opacity-70">
            {entries.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab("long-term")}
          className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
            tab === "long-term"
              ? "bg-lab-green text-primary-foreground"
              : "bg-secondary text-foreground/70 hover:text-foreground"
          }`}
        >
          Long-term
        </button>
        <div className="flex-1" />
        <span className="font-mono text-[10px] tracking-wider text-muted-foreground">
          {streamConnected ? (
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

      {tab === "daily" ? (
        <DailyView
          entries={filtered}
          allEntries={entries}
          query={query}
          setQuery={setQuery}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          selectedContent={selectedContent}
        />
      ) : (
        <LongTermView longTerm={longTerm} />
      )}
    </div>
  );
}

function DailyView({
  entries,
  allEntries,
  query,
  setQuery,
  selectedDate,
  setSelectedDate,
  selectedContent,
}: {
  entries: MemoryEntry[];
  allEntries: MemoryEntry[];
  query: string;
  setQuery: (v: string) => void;
  selectedDate: string | null;
  setSelectedDate: (d: string | null) => void;
  selectedContent: string | null;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-4">
      {/* Left: list */}
      <div className="flex flex-col gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search dates / previews…"
          className="w-full px-3 py-2 rounded bg-card border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:border-lab-green/50 focus:ring-1 focus:ring-lab-green/30"
        />
        <div className="border border-border rounded-md bg-card overflow-hidden">
          {allEntries.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-muted-foreground">
              ▮ no memory files yet
            </div>
          ) : entries.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-muted-foreground">
              no matches for &ldquo;{query}&rdquo;
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {entries.map((e) => {
                const active = e.date === selectedDate;
                return (
                  <li key={e.date}>
                    <button
                      type="button"
                      onClick={() => setSelectedDate(e.date)}
                      className={`w-full text-left px-4 py-3 transition-colors relative ${
                        active
                          ? "bg-lab-green/15 text-foreground"
                          : "hover:bg-secondary/60"
                      }`}
                    >
                      {active && (
                        <span className="absolute left-0 top-2 bottom-2 w-[2px] bg-lab-green rounded-sm" />
                      )}
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-sm text-foreground">
                          {e.date}
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                          {e.words.toLocaleString()} words
                        </span>
                      </div>
                      {e.preview && (
                        <div className="mt-0.5 text-[12px] text-muted-foreground/90 line-clamp-2">
                          {e.preview}
                        </div>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Right: rendered markdown */}
      <div className="border border-border rounded-md bg-card overflow-hidden">
        {selectedDate && selectedContent ? (
          <article className="px-6 py-5 prose-lab">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {selectedContent}
            </ReactMarkdown>
          </article>
        ) : selectedDate ? (
          <div className="px-6 py-12 text-center text-sm text-muted-foreground">
            ▮ loading {selectedDate}…
          </div>
        ) : (
          <div className="px-6 py-12 text-center text-sm text-muted-foreground">
            select an entry on the left to read.
          </div>
        )}
      </div>
    </div>
  );
}

function LongTermView({ longTerm }: { longTerm: LongTerm | null }) {
  if (!longTerm) {
    return (
      <div className="border border-border rounded-md bg-card px-6 py-12 text-center text-sm text-muted-foreground">
        ▮ loading…
      </div>
    );
  }
  if (!longTerm.exists) {
    return (
      <div className="border border-border rounded-md bg-card overflow-hidden">
        <div className="chalk-formulas px-8 py-12 flex flex-col items-center text-center">
          <h3 className="text-base font-medium text-foreground">
            No long-term memory yet.
          </h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-md">
            <span className="font-mono text-foreground/80">MEMORY.md</span>{" "}
            doesn&apos;t exist. AGENTS.md says I should curate distilled
            memories there over time — once I&apos;ve written enough daily
            entries to have something worth keeping. Watching for the file
            now; this view will populate live when it appears.
          </p>
          <p className="mt-3 font-mono text-[10px] tracking-wider text-muted-foreground/70 uppercase">
            ~/.openclaw/workspace/MEMORY.md
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="border border-border rounded-md bg-card overflow-hidden">
      <article className="px-6 py-5 prose-lab">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {longTerm.content}
        </ReactMarkdown>
      </article>
    </div>
  );
}

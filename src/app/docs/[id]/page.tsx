import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import PageHeader from "@/components/PageHeader";
import { readDoc } from "@/lib/docs";

export default async function DocDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const doc = await readDoc(id);
  if (!doc) notFound();

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title={`Docs / ${doc.title}`}
        status={{ label: "LIVE", tone: "online" }}
      />
      <div className="flex-1 px-8 py-8 max-w-4xl">
        <div className="flex flex-col gap-4">
          <Link
            href="/docs"
            className="font-mono text-[11px] text-muted-foreground hover:text-lab-green transition-colors"
          >
            ← All docs
          </Link>

          <div className="flex items-center gap-3 flex-wrap font-mono text-[11px] text-muted-foreground border-b border-border pb-3">
            {doc.type && (
              <span className="font-pixel text-[7px] tracking-wider text-foreground/80 uppercase">
                {doc.type}
              </span>
            )}
            <span className="tabular-nums">{doc.created.slice(0, 10)}</span>
            <span className="text-muted-foreground/50">·</span>
            <span className="tabular-nums">
              {doc.words.toLocaleString()} words
            </span>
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

          <div className="border border-border rounded-md bg-card overflow-hidden">
            <article className="px-6 py-5 prose-lab">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {doc.body}
              </ReactMarkdown>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}

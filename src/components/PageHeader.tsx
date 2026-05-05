type Tone = "online" | "idle" | "warn" | "off";

type Props = {
  title: string;
  status?: { label: string; tone?: Tone };
  actions?: React.ReactNode;
};

const TONE_DOT: Record<Tone, string> = {
  online: "bg-lab-green",
  idle: "bg-lab-amber",
  warn: "bg-lab-amber",
  off: "bg-lab-red",
};

export default function PageHeader({ title, status, actions }: Props) {
  return (
    <header className="border-b border-border bg-background">
      <div className="px-8 py-4 flex items-center justify-between chalk-grid">
        <div className="flex items-center gap-3">
          <span className="font-pixel text-[8px] tracking-widest text-muted-foreground uppercase">
            Mission Control
          </span>
          <span className="text-muted-foreground">/</span>
          <span className="text-sm font-medium text-foreground">{title}</span>
        </div>
        <div className="flex items-center gap-4">
          {status && (
            <div className="flex items-center gap-2 font-mono text-[10px] text-foreground/60">
              <span
                className={`w-1.5 h-1.5 inline-block ${
                  TONE_DOT[status.tone ?? "online"]
                }`}
              />
              <span>{status.label}</span>
            </div>
          )}
          {actions}
        </div>
      </div>
    </header>
  );
}

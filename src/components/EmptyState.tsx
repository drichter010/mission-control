import PixelSenku from "./PixelSenku";

type Props = {
  title: string;
  body: string;
  hint?: string;
};

export default function EmptyState({ title, body, hint }: Props) {
  return (
    <div className="border border-border rounded-md bg-card overflow-hidden">
      <div className="chalk-formulas px-8 py-12 flex flex-col items-center text-center">
        <PixelSenku className="w-10 h-10 opacity-70" />
        <h3 className="mt-3 text-base font-medium text-foreground">{title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground max-w-md">{body}</p>
        {hint && (
          <p className="mt-3 font-mono text-[10px] tracking-wider text-muted-foreground/70 uppercase">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}

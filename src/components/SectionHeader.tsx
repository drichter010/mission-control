type Props = {
  label: string;
  trailing?: React.ReactNode;
};

export default function SectionHeader({ label, trailing }: Props) {
  return (
    <div className="flex items-center gap-3">
      <div className="font-pixel text-[8px] tracking-[0.18em] text-foreground/80 uppercase">
        {label}
      </div>
      <div className="flex-1 border-t border-dashed border-border" />
      {trailing && <div className="shrink-0">{trailing}</div>}
    </div>
  );
}

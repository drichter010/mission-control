type IconName =
  | "tasks"
  | "calendar"
  | "projects"
  | "memory"
  | "docs"
  | "team"
  | "visual";

type Cell = { x: number; y: number; w?: number };

const ICONS: Record<IconName, Cell[]> = {
  // checklist with a tick
  tasks: [
    { x: 0, y: 0, w: 8 },
    { x: 0, y: 1 }, { x: 7, y: 1 },
    { x: 0, y: 2 }, { x: 2, y: 2 }, { x: 4, y: 2, w: 3 }, { x: 7, y: 2 },
    { x: 0, y: 3 }, { x: 7, y: 3 },
    { x: 0, y: 4 }, { x: 2, y: 4 }, { x: 3, y: 4 }, { x: 4, y: 4, w: 3 }, { x: 7, y: 4 },
    { x: 0, y: 5 }, { x: 7, y: 5 },
    { x: 0, y: 6 }, { x: 2, y: 6, w: 3 }, { x: 7, y: 6 },
    { x: 0, y: 7, w: 8 },
  ],
  // calendar grid
  calendar: [
    { x: 1, y: 0 }, { x: 6, y: 0 },
    { x: 0, y: 1, w: 8 },
    { x: 0, y: 2 }, { x: 7, y: 2 },
    { x: 0, y: 3 }, { x: 2, y: 3 }, { x: 4, y: 3 }, { x: 6, y: 3 }, { x: 7, y: 3 },
    { x: 0, y: 4 }, { x: 7, y: 4 },
    { x: 0, y: 5 }, { x: 2, y: 5 }, { x: 4, y: 5 }, { x: 6, y: 5 }, { x: 7, y: 5 },
    { x: 0, y: 6 }, { x: 7, y: 6 },
    { x: 0, y: 7, w: 8 },
  ],
  // folders / projects
  projects: [
    { x: 0, y: 1, w: 3 },
    { x: 0, y: 2, w: 8 },
    { x: 0, y: 3 }, { x: 7, y: 3 },
    { x: 0, y: 4 }, { x: 7, y: 4 },
    { x: 0, y: 5 }, { x: 7, y: 5 },
    { x: 0, y: 6, w: 8 },
  ],
  // brain (3 lobes)
  memory: [
    { x: 2, y: 0, w: 4 },
    { x: 1, y: 1 }, { x: 6, y: 1 },
    { x: 0, y: 2 }, { x: 3, y: 2, w: 2 }, { x: 7, y: 2 },
    { x: 0, y: 3 }, { x: 7, y: 3 },
    { x: 0, y: 4 }, { x: 2, y: 4, w: 4 }, { x: 7, y: 4 },
    { x: 1, y: 5 }, { x: 6, y: 5 },
    { x: 1, y: 6 }, { x: 3, y: 6, w: 2 }, { x: 6, y: 6 },
    { x: 2, y: 7, w: 4 },
  ],
  // pages stack (docs)
  docs: [
    { x: 1, y: 0, w: 5 },
    { x: 1, y: 1 }, { x: 5, y: 1 }, { x: 6, y: 1 },
    { x: 1, y: 2 }, { x: 3, y: 2, w: 2 }, { x: 6, y: 2 },
    { x: 1, y: 3 }, { x: 6, y: 3 },
    { x: 1, y: 4 }, { x: 3, y: 4, w: 2 }, { x: 6, y: 4 },
    { x: 1, y: 5 }, { x: 6, y: 5 },
    { x: 1, y: 6 }, { x: 3, y: 6 }, { x: 6, y: 6 },
    { x: 1, y: 7, w: 6 },
  ],
  // two figures (team / org)
  team: [
    // left head
    { x: 1, y: 1 }, { x: 2, y: 1 },
    { x: 1, y: 2 }, { x: 2, y: 2 },
    // right head
    { x: 5, y: 1 }, { x: 6, y: 1 },
    { x: 5, y: 2 }, { x: 6, y: 2 },
    // shared shoulders
    { x: 0, y: 4, w: 8 },
    { x: 0, y: 5, w: 8 },
    { x: 0, y: 6 }, { x: 3, y: 6, w: 2 }, { x: 7, y: 6 },
    { x: 0, y: 7 }, { x: 3, y: 7, w: 2 }, { x: 7, y: 7 },
  ],
  // monitor / TV (visual)
  visual: [
    { x: 0, y: 1, w: 8 },
    { x: 0, y: 2 }, { x: 7, y: 2 },
    { x: 0, y: 3 }, { x: 2, y: 3, w: 4 }, { x: 7, y: 3 },
    { x: 0, y: 4 }, { x: 7, y: 4 },
    { x: 0, y: 5, w: 8 },
    { x: 2, y: 7, w: 4 },
  ],
};

type Props = {
  name: IconName;
  className?: string;
};

export default function PixelIcon({ name, className = "" }: Props) {
  return (
    <svg
      viewBox="0 0 8 8"
      className={`pixel-edges ${className}`}
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {ICONS[name].map((c, i) => (
        <rect key={i} x={c.x} y={c.y} width={c.w ?? 1} height={1} />
      ))}
    </svg>
  );
}

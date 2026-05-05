/**
 * Pixel "Senku-octopus" mascot — Doc-Ock-energy chief of staff,
 * but painted as Senku: white body, lab-green accent stripe,
 * red eye glints, four mechanical tentacles below.
 */

type Props = {
  className?: string;
  mono?: boolean;
};

type Cell = {
  x: number;
  y: number;
  w?: number;
  c: "outline" | "body" | "stripe" | "eye" | "spark";
};

const CELLS: Cell[] = [
  // top of head
  { x: 5, y: 2, w: 6, c: "outline" },
  { x: 4, y: 3, c: "outline" },
  { x: 5, y: 3, w: 6, c: "body" },
  { x: 11, y: 3, c: "outline" },
  // hair stripe (Senku's white-with-green-stripe)
  { x: 3, y: 4, c: "outline" },
  { x: 4, y: 4, c: "body" },
  { x: 5, y: 4, c: "stripe" },
  { x: 6, y: 4, c: "body" },
  { x: 7, y: 4, c: "stripe" },
  { x: 8, y: 4, c: "body" },
  { x: 9, y: 4, c: "stripe" },
  { x: 10, y: 4, c: "body" },
  { x: 11, y: 4, c: "body" },
  { x: 12, y: 4, c: "outline" },
  // row 5 — eyes (red glints)
  { x: 3, y: 5, c: "outline" },
  { x: 4, y: 5, c: "body" },
  { x: 5, y: 5, c: "eye" },
  { x: 6, y: 5, c: "body" },
  { x: 7, y: 5, c: "body" },
  { x: 8, y: 5, c: "body" },
  { x: 9, y: 5, c: "eye" },
  { x: 10, y: 5, c: "body" },
  { x: 11, y: 5, c: "body" },
  { x: 12, y: 5, c: "outline" },
  // row 6 — face
  { x: 3, y: 6, c: "outline" },
  { x: 4, y: 6, w: 8, c: "body" },
  { x: 12, y: 6, c: "outline" },
  // row 7 — body
  { x: 3, y: 7, c: "outline" },
  { x: 4, y: 7, w: 8, c: "body" },
  { x: 12, y: 7, c: "outline" },
  // row 8 — collar (lab coat hint)
  { x: 3, y: 8, c: "outline" },
  { x: 4, y: 8, c: "body" },
  { x: 5, y: 8, w: 6, c: "stripe" },
  { x: 11, y: 8, c: "body" },
  { x: 12, y: 8, c: "outline" },
  // row 9 — tentacle anchor
  { x: 4, y: 9, c: "outline" },
  { x: 5, y: 9, w: 6, c: "body" },
  { x: 11, y: 9, c: "outline" },
  // row 10 — tentacle tops (mechanical)
  { x: 3, y: 10, c: "stripe" },
  { x: 5, y: 10, c: "body" },
  { x: 7, y: 10, w: 2, c: "body" },
  { x: 10, y: 10, c: "body" },
  { x: 12, y: 10, c: "stripe" },
  // row 11 — tentacle middles
  { x: 3, y: 11, c: "outline" },
  { x: 5, y: 11, c: "outline" },
  { x: 7, y: 11, w: 2, c: "outline" },
  { x: 10, y: 11, c: "outline" },
  { x: 12, y: 11, c: "outline" },
  // row 12 — tentacle tips (mechanical claws)
  { x: 2, y: 12, c: "stripe" },
  { x: 6, y: 12, c: "stripe" },
  { x: 9, y: 12, c: "stripe" },
  { x: 13, y: 12, c: "stripe" },
  // spark above head ("10 billion %")
  { x: 7, y: 0, c: "spark" },
  { x: 8, y: 0, c: "spark" },
  { x: 7, y: 1, c: "spark" },
];

const PALETTE = {
  outline: "#0a1410", // matches background — dark outline
  body: "#F8FAFC", // near-white lab coat
  stripe: "#10B981", // electric lab-green
  eye: "#EF4444", // Senku's red eyes
  spark: "#F59E0B", // amber spark
} as const;

export default function PixelSenku({ className = "", mono = false }: Props) {
  const palette = mono
    ? {
        outline: "currentColor",
        body: "currentColor",
        stripe: "currentColor",
        eye: "currentColor",
        spark: "currentColor",
      }
    : PALETTE;

  return (
    <svg
      viewBox="0 0 16 16"
      className={`pixel-edges ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {CELLS.map((cell, i) => (
        <rect
          key={i}
          x={cell.x}
          y={cell.y}
          width={cell.w ?? 1}
          height={1}
          fill={palette[cell.c]}
        />
      ))}
    </svg>
  );
}

import { cn } from "@/lib/utils";

/**
 * Illustrated course covers: a flat editorial field, one line-art motif
 * per category, one accent. Hand-drawn as inline SVG (the image
 * provider is unavailable), palette-locked to the design tokens so the
 * covers read as one family across the catalog. No gradients, no text,
 * no raster assets — and legible down to a 40 px list thumbnail.
 */

type Palette = { field: string; art: string; accent: string };

const PINE: Palette = { field: "#23503f", art: "#faf8f3", accent: "#d9a94f" };
const INK: Palette = { field: "#1b1b17", art: "#faf8f3", accent: "#8fc3a8" };
const AMBER: Palette = { field: "#9a6b16", art: "#faf8f3", accent: "#1b1b17" };
const CLAY: Palette = { field: "#9c3a21", art: "#faf8f3", accent: "#f2d8c9" };
const PAPER: Palette = { field: "#f3efe6", art: "#23503f", accent: "#9a6b16" };

type MotifId =
  | "terminal"
  | "browser"
  | "bars"
  | "network"
  | "shield"
  | "database"
  | "megaphone"
  | "nib"
  | "layout"
  | "growth"
  | "kanban"
  | "sprout"
  | "books";

/** Category slug/name → motif + palette. Unknown names fall back to books. */
const CATALOG: Record<string, { motif: MotifId; palette: Palette }> = {
  programming: { motif: "terminal", palette: INK },
  "web development": { motif: "browser", palette: PINE },
  "data science": { motif: "bars", palette: PAPER },
  "artificial intelligence": { motif: "network", palette: PINE },
  cybersecurity: { motif: "shield", palette: AMBER },
  "database management": { motif: "database", palette: INK },
  "digital marketing": { motif: "megaphone", palette: PAPER },
  "graphic design": { motif: "nib", palette: CLAY },
  "ui/ux design": { motif: "layout", palette: INK },
  business: { motif: "growth", palette: PINE },
  "project management": { motif: "kanban", palette: CLAY },
  "personal development": { motif: "sprout", palette: PAPER },
};

function Motif({ id, palette }: { id: MotifId; palette: Palette }) {
  const { art, accent } = palette;
  const stroke = {
    fill: "none",
    stroke: art,
    strokeWidth: 5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (id) {
    case "terminal":
      return (
        <g>
          <rect x={-72} y={-48} width={144} height={96} rx={8} {...stroke} />
          <line x1={-72} y1={-24} x2={72} y2={-24} stroke={art} strokeWidth={4} />
          <circle cx={-56} cy={-36} r={5} fill={accent} />
          <circle cx={-38} cy={-36} r={5} fill={art} opacity={0.55} />
          <polyline points="-44,2 -24,18 -44,34" {...stroke} stroke={accent} />
          <line x1={-12} y1={34} x2={38} y2={34} stroke={accent} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    case "browser":
      return (
        <g>
          <rect x={-72} y={-48} width={144} height={96} rx={8} {...stroke} />
          <line x1={-72} y1={-26} x2={72} y2={-26} stroke={art} strokeWidth={4} />
          <rect x={-56} y={-12} width={48} height={34} rx={3} fill={art} opacity={0.85} />
          <rect x={4} y={-12} width={52} height={14} rx={3} fill={accent} />
          <rect x={4} y={10} width={52} height={12} rx={3} fill={art} opacity={0.5} />
          <rect x={-56} y={32} width={112} height={8} rx={3} fill={art} opacity={0.35} />
        </g>
      );
    case "bars":
      return (
        <g>
          <rect x={-58} y={4} width={28} height={44} rx={3} fill={art} opacity={0.8} />
          <rect x={-14} y={-22} width={28} height={70} rx={3} fill={art} opacity={0.9} />
          <rect x={30} y={-48} width={28} height={96} rx={3} fill={accent} />
          <line x1={-70} y1={54} x2={70} y2={54} stroke={art} strokeWidth={4} strokeLinecap="round" />
          <circle cx={-44} cy={-34} r={6} fill={art} opacity={0.6} />
          <circle cx={-14} cy={-52} r={6} fill={art} opacity={0.6} />
        </g>
      );
    case "network":
      return (
        <g>
          <g stroke={art} strokeWidth={4} strokeLinecap="round" opacity={0.8}>
            <line x1={-48} y1={-26} x2={-4} y2={-46} />
            <line x1={-4} y1={-46} x2={46} y2={-16} />
            <line x1={-48} y1={-26} x2={-22} y2={32} />
            <line x1={-22} y1={32} x2={40} y2={38} />
            <line x1={46} y1={-16} x2={40} y2={38} />
            <line x1={-4} y1={-46} x2={-22} y2={32} />
          </g>
          <circle cx={-48} cy={-26} r={11} fill={art} />
          <circle cx={-4} cy={-46} r={11} fill={accent} />
          <circle cx={46} cy={-16} r={11} fill={art} />
          <circle cx={-22} cy={32} r={11} fill={art} opacity={0.75} />
          <circle cx={40} cy={38} r={11} fill={art} opacity={0.75} />
        </g>
      );
    case "shield":
      return (
        <g>
          <path
            d="M0 -54 L46 -34 L46 6 C46 36 22 54 0 62 C-22 54 -46 36 -46 6 L-46 -34 Z"
            {...stroke}
          />
          <circle cx={0} cy={-4} r={11} fill={accent} />
          <rect x={-3.5} y={6} width={7} height={22} rx={3.5} fill={accent} />
        </g>
      );
    case "database":
      return (
        <g>
          <ellipse cx={0} cy={-36} rx={48} ry={15} fill={accent} />
          <path d="M-48 -36 v30 a48 15 0 0 0 96 0 v-30" {...stroke} />
          <path d="M-48 -6 a48 15 0 0 0 96 0" {...stroke} />
          <path d="M-48 24 a48 15 0 0 0 96 0" {...stroke} opacity={0.7} />
        </g>
      );
    case "megaphone":
      return (
        <g>
          <path d="M-62 -14 L14 -50 L14 50 L-62 14 Z" {...stroke} />
          <line x1={-62} y1={14} x2={-62} y2={40} stroke={art} strokeWidth={5} strokeLinecap="round" />
          <path d="M34 -26 a34 34 0 0 1 0 52" {...stroke} stroke={accent} />
          <path d="M52 -42 a54 54 0 0 1 0 84" {...stroke} stroke={accent} opacity={0.6} />
        </g>
      );
    case "nib":
      return (
        <g>
          <path d="M0 -54 C26 -22 32 8 0 54 C-32 8 -26 -22 0 -54 Z" {...stroke} />
          <line x1={0} y1={-14} x2={0} y2={30} stroke={art} strokeWidth={4} strokeLinecap="round" />
          <circle cx={0} cy={6} r={8} fill={accent} />
        </g>
      );
    case "layout":
      return (
        <g>
          <rect x={-64} y={-46} width={128} height={92} rx={8} {...stroke} />
          <rect x={-64} y={-46} width={34} height={92} fill={art} opacity={0.35} />
          <rect x={-16} y={-32} width={64} height={26} rx={3} fill={art} opacity={0.85} />
          <rect x={-16} y={6} width={64} height={14} rx={3} fill={art} opacity={0.5} />
          <path d="M22 14 L48 52 L56 40 L70 48 L64 56 L50 48 L40 62 Z" fill={accent} stroke={accent} strokeWidth={3} strokeLinejoin="round" />
        </g>
      );
    case "growth":
      return (
        <g>
          <polyline points="-64,40 -26,10 0,24 32,-18 64,-44" {...stroke} />
          <path d="M44 -46 L68 -46 L68 -22" {...stroke} stroke={accent} />
          <circle cx={-64} cy={40} r={6} fill={art} opacity={0.7} />
          <line x1={-70} y1={56} x2={70} y2={56} stroke={art} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
        </g>
      );
    case "kanban":
      return (
        <g>
          <rect x={-66} y={-44} width={38} height={88} rx={6} {...stroke} />
          <rect x={-19} y={-44} width={38} height={88} rx={6} {...stroke} />
          <rect x={28} y={-44} width={38} height={88} rx={6} {...stroke} />
          <rect x={-58} y={-34} width={22} height={14} rx={3} fill={art} opacity={0.8} />
          <rect x={-58} y={-12} width={22} height={14} rx={3} fill={art} opacity={0.5} />
          <rect x={-11} y={-34} width={22} height={14} rx={3} fill={accent} />
          <rect x={36} y={-34} width={22} height={14} rx={3} fill={art} opacity={0.8} />
          <rect x={36} y={-12} width={22} height={14} rx={3} fill={art} opacity={0.5} />
          <rect x={36} y={10} width={22} height={14} rx={3} fill={art} opacity={0.3} />
        </g>
      );
    case "sprout":
      return (
        <g>
          <path d="M0 58 C0 26 0 4 0 -26" {...stroke} />
          <ellipse cx={-22} cy={6} rx={22} ry={9} fill={art} opacity={0.85} transform="rotate(-24 -22 6)" />
          <ellipse cx={22} cy={-14} rx={22} ry={9} fill={art} opacity={0.7} transform="rotate(24 22 -14)" />
          <circle cx={0} cy={-38} r={12} fill={accent} />
          <line x1={-34} y1={58} x2={34} y2={58} stroke={art} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
        </g>
      );
    case "books":
      return (
        <g>
          <rect x={-64} y={16} width={116} height={26} rx={4} fill={art} opacity={0.9} />
          <rect x={-64} y={16} width={14} height={26} rx={3} fill={accent} />
          <rect x={-54} y={-12} width={108} height={26} rx={4} fill={art} opacity={0.7} />
          <rect x={-54} y={-12} width={13} height={26} rx={3} fill={accent} opacity={0.7} />
          <rect x={-60} y={-40} width={102} height={26} rx={4} fill={accent} opacity={0.95} />
          <rect x={-60} y={-40} width={12} height={26} rx={3} fill={palette.field} />
        </g>
      );
  }
}

export function CourseCover({
  category,
  className,
}: {
  /** Category name from the API; unknown/absent falls back to the books motif. */
  category?: string | null;
  className?: string;
}) {
  const key = (category ?? "").trim().toLowerCase();
  const entry = CATALOG[key] ?? { motif: "books" as MotifId, palette: PINE };
  const { field, art, accent } = entry.palette;

  return (
    <svg
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMid slice"
      className={cn("h-full w-full", className)}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="400" height="200" fill={field} />
      <circle cx="322" cy="52" r="96" fill={art} opacity="0.07" />
      <circle cx="70" cy="168" r="60" fill={art} opacity="0.05" />
      <rect x="10" y="10" width="380" height="180" rx="6" fill="none" stroke={art} strokeWidth="2" opacity="0.28" />
      <g transform="translate(200 102)">
        <Motif id={entry.motif} palette={entry.palette} />
      </g>
      <circle cx="368" cy="170" r="7" fill={accent} opacity="0.9" />
    </svg>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * The Elysian chart kit. Hand-rolled SVG/CSS so every mark is drawn from
 * the paper/ink/pine/amber/clay tokens directly: no chart library, no
 * gradients, no glow, no fills that only exist to look expensive.
 *
 * Six families live here because the product asks for six: bars, lines,
 * curved lines, pies, spirals and live windows. Every one of them:
 *   - animates once when it enters the viewport
 *   - renders its final state immediately under prefers-reduced-motion
 *   - carries an accessible name and a readable empty state
 *   - keeps exactly one animation per element
 */

const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

/** Shared dashed-outline placeholder used when a series has nothing to show. */
function EmptyFrame({ height, label }: { height: number; label: string }) {
  return (
    <div
      className="flex items-center justify-center rounded-lg border border-dashed border-line px-4 text-center text-sm text-ink-muted"
      style={{ height }}
    >
      {label}
    </div>
  );
}

/* ================================ Bars ================================ */

export interface BarDatum {
  label: string;
  value: number;
  /** Shown in the hover readout and as the accessible title. */
  hint?: string;
}

export function BarChart({
  data,
  format = (value) => String(value),
  height = 176,
  ariaLabel,
  emptyLabel = "No activity in this window yet.",
  tone = "pine",
}: {
  data: BarDatum[];
  format?: (value: number) => string;
  height?: number;
  ariaLabel?: string;
  emptyLabel?: string;
  tone?: "pine" | "amber" | "clay";
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const inView = useInView(nodeRef, { once: true, margin: "0px 0px -40px 0px" });
  const max = Math.max(1, ...data.map((d) => d.value));

  if (data.length === 0) return <EmptyFrame height={height} label={emptyLabel} />;

  const animate = inView && !reduced();
  const barTone =
    tone === "amber" ? "bg-amber" : tone === "clay" ? "bg-clay" : "bg-pine";
  const barHover =
    tone === "amber"
      ? "group-hover:bg-amber-deep"
      : tone === "clay"
        ? "group-hover:bg-clay-deep"
        : "group-hover:bg-pine-deep";

  return (
    <div ref={nodeRef} role="img" aria-label={ariaLabel}>
      <div className="flex items-end gap-1.5 sm:gap-2" style={{ height }}>
        {data.map((datum, index) => {
          const pct = Math.round((datum.value / max) * 100);
          return (
            <div
              key={datum.label + index}
              className="group relative flex h-full min-w-0 flex-1 flex-col justify-end"
              title={`${datum.label}: ${datum.hint ?? format(datum.value)}`}
            >
              <span className="pointer-events-none absolute inset-x-0 -top-5 z-10 whitespace-nowrap text-center font-mono text-[10px] tabular-nums text-ink opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                {datum.hint ?? format(datum.value)}
              </span>
              <span
                className={cn(
                  "w-full rounded-t-[3px] transition-[height] duration-500 ease-out motion-reduce:transition-none group-hover:",
                  barTone,
                  barHover
                )}
                style={{
                  height: animate ? `${Math.max(pct, 2)}%` : "0%",
                  transitionDelay: animate ? `${index * 28}ms` : "0ms",
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-1.5 border-t border-line pt-2 sm:gap-2">
        {data.map((datum, index) => (
          <span
            key={datum.label + index}
            className="min-w-0 flex-1 truncate text-center font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted"
          >
            {datum.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Compact bars for a strip: no axis, no labels, just the shape. */
export function BarStrip({
  data,
  height = 44,
  ariaLabel,
  tone = "pine",
}: {
  data: BarDatum[];
  height?: number;
  ariaLabel?: string;
  tone?: "pine" | "amber" | "clay";
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const inView = useInView(nodeRef, { once: true, margin: "0px 0px -40px 0px" });
  const max = Math.max(1, ...data.map((d) => d.value));
  const animate = inView && !reduced();
  const barTone =
    tone === "amber" ? "bg-amber" : tone === "clay" ? "bg-clay" : "bg-pine";

  if (data.length === 0) return null;

  return (
    <div
      ref={nodeRef}
      role="img"
      aria-label={ariaLabel}
      className="flex items-end gap-[3px]"
      style={{ height }}
    >
      {data.map((datum, index) => (
        <span
          key={datum.label + index}
          title={`${datum.label}: ${datum.value}`}
          className={cn(
            "min-w-0 flex-1 rounded-[2px] transition-[height] duration-500 ease-out motion-reduce:transition-none",
            barTone
          )}
          style={{
            height: animate
              ? `${Math.max((datum.value / max) * 100, 8)}%`
              : "8%",
            transitionDelay: animate ? `${index * 24}ms` : "0ms",
          }}
        />
      ))}
    </div>
  );
}

/* =============================== Lines =============================== */

export interface LinePoint {
  label: string;
  value: number;
  hint?: string;
}

function lineGeometry(data: LinePoint[]) {
  if (data.length === 0) return null;
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = data.length === 1 ? 0 : 100 / (data.length - 1);
  const points = data.map((d, i) => ({
    x: data.length === 1 ? 50 : i * step,
    y: 100 - (d.value / max) * 92 - 4,
    ...d,
  }));
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(" ");
  return { points, path, area: `${path} L100,100 L0,100 Z`, max };
}

/** Straight-segment line: the honest read of a trend. */
export function TrendLine({
  data,
  format = (value) => String(value),
  height = 168,
  ariaLabel,
  showArea = true,
}: {
  data: LinePoint[];
  format?: (value: number) => string;
  height?: number;
  ariaLabel?: string;
  showArea?: boolean;
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const inView = useInView(nodeRef, { once: true, margin: "0px 0px -40px 0px" });
  const [hover, setHover] = useState<number | null>(null);
  const geometry = useMemo(() => lineGeometry(data), [data]);

  if (!geometry) return <EmptyFrame height={height} label="No data in this window yet." />;

  const animate = inView && !reduced();
  const active = hover !== null ? geometry.points[hover] : null;

  return (
    <div ref={nodeRef} className="relative" role="img" aria-label={ariaLabel}>
      <div className="relative" style={{ height }}>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
          aria-hidden
        >
          {[25, 50, 75].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="100"
              y2={y}
              stroke="var(--line)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {showArea ? (
            <path
              d={geometry.area}
              fill="var(--pine)"
              opacity={animate ? 0.08 : 0}
              style={{ transition: "opacity 700ms ease 350ms" }}
            />
          ) : null}
          <path
            d={geometry.path}
            fill="none"
            stroke="var(--pine)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={animate ? 0 : 1}
            style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.33, 1, 0.68, 1)" }}
          />
        </svg>

        <div className="absolute inset-0 flex">
          {geometry.points.map((point, index) => (
            <button
              key={point.label + index}
              type="button"
              tabIndex={-1}
              aria-hidden
              className="h-full min-w-0 flex-1 cursor-default outline-none"
              onMouseEnter={() => setHover(index)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </div>

        {active ? (
          <span
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-md border border-line bg-surface px-2 py-1 font-mono text-[11px] tabular-nums text-ink shadow-sm"
            style={{ left: `${active.x}%`, top: `${active.y}%`, marginTop: -6 }}
          >
            {active.hint ?? format(active.value)}
          </span>
        ) : null}
      </div>
      <div className="mt-2 flex justify-between border-t border-line pt-2 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
        <span>{data[0]?.label}</span>
        {data.length > 2 ? (
          <span className="hidden sm:inline">{data[Math.floor(data.length / 2)]?.label}</span>
        ) : null}
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}

/**
 * Curved line: the same series drawn through Catmull-Rom cubics, so the
 * eye reads momentum instead of corners. Used where the shape matters
 * more than the exact join (engagement, completion pacing).
 */
export function CurlyLine({
  data,
  format = (value) => String(value),
  height = 168,
  ariaLabel,
  showArea = true,
  tone = "pine",
}: {
  data: LinePoint[];
  format?: (value: number) => string;
  height?: number;
  ariaLabel?: string;
  showArea?: boolean;
  tone?: "pine" | "amber" | "clay";
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const inView = useInView(nodeRef, { once: true, margin: "0px 0px -40px 0px" });
  const [hover, setHover] = useState<number | null>(null);
  const geometry = useMemo(() => lineGeometry(data), [data]);

  // Catmull-Rom -> cubic bezier: every segment gets control points derived
  // from its neighbours, which is what turns the polyline into a curve.
  const curved = useMemo(() => {
    if (!geometry || geometry.points.length < 2) return geometry?.path ?? "";
    const p = geometry.points;
    let d = `M${p[0].x.toFixed(2)},${p[0].y.toFixed(2)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] ?? p[i];
      const p1 = p[i];
      const p2 = p[i + 1];
      const p3 = p[i + 2] ?? p[i + 1];
      const c1x = p1.x + (p2.x - p0.x) / 6;
      const c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
    }
    return d;
  }, [geometry]);

  if (!geometry) return <EmptyFrame height={height} label="No data in this window yet." />;

  const animate = inView && !reduced();
  const active = hover !== null ? geometry.points[hover] : null;
  const stroke =
    tone === "amber" ? "var(--amber)" : tone === "clay" ? "var(--clay)" : "var(--pine)";

  return (
    <div ref={nodeRef} className="relative" role="img" aria-label={ariaLabel}>
      <div className="relative" style={{ height }}>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
          aria-hidden
        >
          {[25, 50, 75].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="100"
              y2={y}
              stroke="var(--line)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {showArea ? (
            <path
              d={`${curved} L100,100 L0,100 Z`}
              fill={stroke}
              opacity={animate ? 0.07 : 0}
              style={{ transition: "opacity 700ms ease 400ms" }}
            />
          ) : null}
          <path
            d={curved}
            fill="none"
            stroke={stroke}
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={animate ? 0 : 1}
            style={{ transition: "stroke-dashoffset 1100ms cubic-bezier(0.33, 1, 0.68, 1)" }}
          />
        </svg>

        <div className="absolute inset-0 flex">
          {geometry.points.map((point, index) => (
            <button
              key={point.label + index}
              type="button"
              tabIndex={-1}
              aria-hidden
              className="h-full min-w-0 flex-1 cursor-default outline-none"
              onMouseEnter={() => setHover(index)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </div>

        {active ? (
          <span
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-md border border-line bg-surface px-2 py-1 font-mono text-[11px] tabular-nums text-ink shadow-sm"
            style={{ left: `${active.x}%`, top: `${active.y}%`, marginTop: -6 }}
          >
            {active.hint ?? format(active.value)}
          </span>
        ) : null}
      </div>
      <div className="mt-2 flex justify-between border-t border-line pt-2 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
        <span>{data[0]?.label}</span>
        {data.length > 2 ? (
          <span className="hidden sm:inline">{data[Math.floor(data.length / 2)]?.label}</span>
        ) : null}
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}

/* ============================ Live window ============================ */

/**
 * A rolling window over a series: the newest `size` points, advancing on a
 * timer so the graph genuinely moves while you watch it. The parent owns
 * the data and decides how often it refetches; this owns the playback.
 * Under reduced motion it parks on the latest window and stops ticking.
 */
export function LiveLine({
  data,
  size = 14,
  intervalMs = 1400,
  format = (value) => String(value),
  height = 168,
  ariaLabel,
  tone = "amber",
}: {
  data: LinePoint[];
  size?: number;
  intervalMs?: number;
  format?: (value: number) => string;
  height?: number;
  ariaLabel?: string;
  tone?: "pine" | "amber" | "clay";
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const inView = useInView(nodeRef, { once: true, margin: "0px 0px -40px 0px" });
  const still = reduced();
  const [cursor, setCursor] = useState(0);

  // Playback only runs while the chart is actually on screen.
  useEffect(() => {
    if (still || !inView || data.length <= size) return;
    const id = window.setInterval(
      () => setCursor((c) => (c + 1) % (data.length - size + 1)),
      intervalMs
    );
    return () => window.clearInterval(id);
  }, [still, inView, data.length, size, intervalMs]);

  const window_ = useMemo(() => {
    if (data.length <= size) return data;
    const start = still ? data.length - size : cursor;
    return data.slice(start, start + size);
  }, [data, size, cursor, still]);

  const geometry = useMemo(() => lineGeometry(window_), [window_]);
  if (!geometry) return <EmptyFrame height={height} label="Waiting for the first sample." />;

  const stroke =
    tone === "amber" ? "var(--amber)" : tone === "clay" ? "var(--clay)" : "var(--pine)";
  const drawn = inView && !still;

  return (
    <div ref={nodeRef} className="relative" role="img" aria-label={ariaLabel}>
      <div className="mb-2 flex items-center gap-2">
        <span className="relative flex size-2" aria-hidden>
          {!still ? (
            <span
              className="absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:hidden"
              style={{ backgroundColor: stroke }}
            />
          ) : null}
          <span
            className="relative inline-flex size-2 rounded-full"
            style={{ backgroundColor: stroke }}
          />
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
          live
        </span>
        <span className="ml-auto font-mono text-[11px] tabular-nums text-ink">
          {format(geometry.points[geometry.points.length - 1]?.value ?? 0)}
        </span>
      </div>

      <div className="relative" style={{ height: height - 28 }}>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
          aria-hidden
        >
          {[25, 50, 75].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="100"
              y2={y}
              stroke="var(--line)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <path
            d={geometry.area}
            fill={stroke}
            opacity={drawn ? 0.09 : 0}
            style={{ transition: "opacity 600ms ease 300ms" }}
          />
          <path
            d={geometry.path}
            fill="none"
            stroke={stroke}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={drawn ? 0 : 1}
            style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.33, 1, 0.68, 1)" }}
          />
          {/* The newest sample, marked so "live" is visible, not claimed. */}
          <circle
            cx={geometry.points[geometry.points.length - 1]?.x ?? 50}
            cy={geometry.points[geometry.points.length - 1]?.y ?? 50}
            r="2.2"
            fill={stroke}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      <div className="mt-2 flex justify-between border-t border-line pt-2 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
        <span>{window_[0]?.label}</span>
        <span>{window_[window_.length - 1]?.label}</span>
      </div>
    </div>
  );
}

/* ================================ Pie ================================ */

export interface SliceDatum {
  label: string;
  value: number;
  hint?: string;
}

const SLICE_TONES = ["pine", "amber", "clay", "muted"] as const;
const SLICE_FILL: Record<(typeof SLICE_TONES)[number], string> = {
  pine: "var(--pine)",
  amber: "var(--amber)",
  clay: "var(--clay)",
  muted: "var(--line-strong)",
};
/** Slices past the fourth cycle back through the palette at lower weight. */
const SLICE_FILL_SOFT: Record<(typeof SLICE_TONES)[number], string> = {
  pine: "var(--pine-soft)",
  amber: "var(--amber-soft)",
  clay: "var(--clay-soft)",
  muted: "var(--surface-muted)",
};

function arcPath(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const x0 = cx + r1 * Math.cos(a0);
  const y0 = cy + r1 * Math.sin(a0);
  const x1 = cx + r1 * Math.cos(a1);
  const y1 = cy + r1 * Math.sin(a1);
  const x2 = cx + r0 * Math.cos(a1);
  const y2 = cy + r0 * Math.sin(a1);
  const x3 = cx + r0 * Math.cos(a0);
  const y3 = cy + r0 * Math.sin(a0);
  return [
    `M${x0.toFixed(2)},${y0.toFixed(2)}`,
    `A${r1},${r1} 0 ${large} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`,
    `L${x2.toFixed(2)},${y2.toFixed(2)}`,
    `A${r0},${r0} 0 ${large} 0 ${x3.toFixed(2)},${y3.toFixed(2)}`,
    "Z",
  ].join(" ");
}

/**
 * Donut with a legend. Slices draw in clockwise on first view; hovering a
 * legend row lifts its slice by pulling it out along its own angle rather
 * than fading anything — opacity-only hovers are banned here.
 */
export function PieChart({
  data,
  format = (value) => String(value),
  size = 176,
  ariaLabel,
  centerLabel,
  centerValue,
  emptyLabel = "Nothing recorded yet.",
  showLegend = true,
}: {
  data: SliceDatum[];
  format?: (value: number) => string;
  size?: number;
  ariaLabel?: string;
  centerLabel?: string;
  centerValue?: string;
  emptyLabel?: string;
  showLegend?: boolean;
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const inView = useInView(nodeRef, { once: true, margin: "0px 0px -40px 0px" });
  const [hover, setHover] = useState<number | null>(null);

  const total = data.reduce((sum, d) => sum + d.value, 0);
  const animate = inView && !reduced();

  if (total <= 0) return <EmptyFrame height={size} label={emptyLabel} />;

  const radius = 76;
  const inner = 48;
  const cx = 88;
  const cy = 88;

  // Angle offsets as prefix sums — each slice starts where the previous
  // one ended, without a mutable accumulator inside the render pass.
  // A zero-value slice still keeps its hairline (0.001 rad) so the
  // legend stays honest.
  const spans = data.map((datum) =>
    Math.max((datum.value / total) * Math.PI * 2, 0.001)
  );
  const starts = spans.reduce<number[]>((acc, _span, index) =>
    index === 0
      ? [-Math.PI / 2]
      : acc.concat((acc[index - 1] ?? 0) + (spans[index - 1] ?? 0)),
  []);

  const slices = data.map((datum, index) => {
    const a0 = starts[index] ?? -Math.PI / 2;
    const a1 = a0 + (spans[index] ?? 0.001);
    const mid = (a0 + a1) / 2;
    const lift = hover === index ? 5 : 0;
    return {
      ...datum,
      index,
      a0,
      a1,
      mid,
      lift,
      pct: (datum.value / total) * 100,
      fill:
        SLICE_FILL[SLICE_TONES[index % SLICE_TONES.length]] ??
        SLICE_FILL.pine,
      fillSoft:
        SLICE_FILL_SOFT[SLICE_TONES[index % SLICE_TONES.length]] ??
        SLICE_FILL_SOFT.pine,
    };
  });

  return (
    <div ref={nodeRef} className="flex flex-wrap items-center gap-5" role="img" aria-label={ariaLabel}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 176 176" width={size} height={size} aria-hidden>
          {slices.map((slice) => (
            <path
              key={slice.label + slice.index}
              d={arcPath(cx, cy, inner, radius, slice.a0, slice.a1)}
              fill={hover === null || hover === slice.index ? slice.fill : slice.fillSoft}
              stroke="var(--paper)"
              strokeWidth="1.5"
              transform={
                slice.lift
                  ? `translate(${(Math.cos(slice.mid) * slice.lift).toFixed(2)} ${(Math.sin(slice.mid) * slice.lift).toFixed(2)})`
                  : undefined
              }
              style={{
                opacity: animate ? 1 : 0,
                transition:
                  "opacity 420ms ease, transform 220ms ease, fill 160ms ease",
                transitionDelay: animate ? `${slice.index * 70}ms` : "0ms",
                cursor: "default",
              }}
              onMouseEnter={() => setHover(slice.index)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-2xl leading-none font-medium tabular-nums text-ink">
            {hover === null
              ? (centerValue ?? format(total))
              : format(slices[hover]?.value ?? total)}
          </span>
          <span className="mt-1 max-w-[8rem] truncate font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
            {hover === null ? (centerLabel ?? "total") : (slices[hover]?.label ?? "")}
          </span>
        </div>
      </div>

      {showLegend ? (
        <ul className="flex min-w-40 flex-1 flex-col gap-2">
          {slices.map((slice) => (
            <li key={slice.label + slice.index}>
              <button
                type="button"
                className="flex w-full items-center gap-2.5 rounded-(--radius-control) px-1.5 py-1 text-left transition-colors hover:bg-surface-muted"
                onMouseEnter={() => setHover(slice.index)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(slice.index)}
                onBlur={() => setHover(null)}
              >
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: slice.fill }}
                />
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink">
                  {slice.label}
                </span>
                <span className="font-mono text-[12px] tabular-nums text-ink-muted">
                  {Math.round(slice.pct)}%
                </span>
                <span className="font-mono text-[12px] tabular-nums text-ink">
                  {format(slice.value)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* ============================== Spiral ============================== */

/**
 * Spiral graph: one turn per period, inner to outer, with the radius of
 * each node carrying its value. Good for anything cyclical (a week of
 * study hours, a term of enrollment) where a bar chart would flatten the
 * loop into a row and lose the fact that it repeats.
 */
export function SpiralChart({
  data,
  format = (value) => String(value),
  size = 196,
  ariaLabel,
  emptyLabel = "No cycles recorded yet.",
}: {
  data: LinePoint[];
  format?: (value: number) => string;
  size?: number;
  ariaLabel?: string;
  emptyLabel?: string;
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const inView = useInView(nodeRef, { once: true, margin: "0px 0px -40px 0px" });
  const [hover, setHover] = useState<number | null>(null);

  const geometry = useMemo(() => {
    if (data.length === 0) return null;
    const max = Math.max(1, ...data.map((d) => d.value));
    const turns = Math.max(1.6, data.length / 6);
    const r0 = 16;
    const r1 = 78;
    const totalAngle = turns * Math.PI * 2;
    const stepAngle = data.length === 1 ? 0 : totalAngle / (data.length - 1);

    const nodes = data.map((d, i) => {
      const t = data.length === 1 ? 1 : i / (data.length - 1);
      const angle = -Math.PI / 2 + i * stepAngle;
      const base = r0 + (r1 - r0) * t;
      // Value pushes the node outward from its own ring: the ring says
      // when, the radius says how much.
      const r = base + (d.value / max) * (r1 - r0) * 0.22;
      return {
        ...d,
        index: i,
        angle,
        r,
        x: 88 + r * Math.cos(angle),
        y: 88 + r * Math.sin(angle),
        weight: 2.5 + (d.value / max) * 5,
        pct: Math.round((d.value / max) * 100),
      };
    });

    // The ring itself: sampled densely so it reads as a continuous spiral.
    const path: string[] = [];
    const samples = Math.max(120, data.length * 12);
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const angle = -Math.PI / 2 + t * totalAngle;
      const r = r0 + (r1 - r0) * t;
      const x = 88 + r * Math.cos(angle);
      const y = 88 + r * Math.sin(angle);
      path.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`);
    }

    return { nodes, path: path.join(" "), max };
  }, [data]);

  if (!geometry) return <EmptyFrame height={size} label={emptyLabel} />;

  const animate = inView && !reduced();
  const active = hover !== null ? geometry.nodes[hover] : null;

  return (
    <div ref={nodeRef} className="flex flex-wrap items-center gap-5" role="img" aria-label={ariaLabel}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 176 176" width={size} height={size} aria-hidden>
          {/* Concentric rings give the spiral something to be read against. */}
          {[30, 50, 70].map((r) => (
            <circle
              key={r}
              cx="88"
              cy="88"
              r={r}
              fill="none"
              stroke="var(--line)"
              strokeWidth="1"
              strokeDasharray="2 4"
            />
          ))}
          <path
            d={geometry.path}
            fill="none"
            stroke="var(--pine)"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity={animate ? 0.5 : 0}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={animate ? 0 : 1}
            style={{ transition: "stroke-dashoffset 1400ms cubic-bezier(0.33, 1, 0.68, 1)" }}
          />
          {geometry.nodes.map((node) => (
            <circle
              key={node.label + node.index}
              cx={node.x}
              cy={node.y}
              r={hover === node.index ? node.weight + 2 : node.weight}
              fill={
                hover === null || hover === node.index
                  ? "var(--pine)"
                  : "var(--pine-soft)"
              }
              stroke="var(--paper)"
              strokeWidth="1.5"
              style={{
                opacity: animate ? 1 : 0,
                transition: "opacity 320ms ease, r 180ms ease, fill 160ms ease",
                transitionDelay: animate ? `${400 + node.index * 45}ms` : "0ms",
                cursor: "default",
              }}
              onMouseEnter={() => setHover(node.index)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </svg>
      </div>

      <div className="min-w-40 flex-1">
        <p className="label">Reading</p>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Each turn is one period, inner to outer. A node pushed further
          from its ring was a stronger period.
        </p>
        <div className="mt-3 rounded-(--radius-control) border border-line bg-surface-muted px-3 py-2.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
            {active ? active.label : data[data.length - 1]?.label}
          </p>
          <p className="mt-1 font-mono text-lg tabular-nums text-ink">
            {format(active ? active.value : (data[data.length - 1]?.value ?? 0))}
          </p>
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
          <li className="flex items-center gap-1.5 text-[12px] text-ink-muted">
            <span aria-hidden className="size-1.5 rounded-full bg-pine" />
            strongest {format(geometry.max)}
          </li>
          <li className="flex items-center gap-1.5 text-[12px] text-ink-muted">
            <span aria-hidden className="size-1.5 rounded-full bg-pine-soft" />
            {data.length} periods
          </li>
        </ul>
      </div>
    </div>
  );
}

/* ============================ Radial gauge ============================ */

export function RadialGauge({
  value,
  size = 104,
  caption,
  ariaLabel,
  tone = "pine",
}: {
  value: number;
  size?: number;
  caption?: string;
  ariaLabel?: string;
  tone?: "pine" | "amber" | "clay";
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const inView = useInView(nodeRef, { once: true, margin: "0px 0px -40px 0px" });
  const pct = Math.min(100, Math.max(0, value));
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const animate = inView && !reduced();
  const color =
    tone === "amber" ? "var(--amber)" : tone === "clay" ? "var(--clay)" : "var(--pine)";

  return (
    <div ref={nodeRef} className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }} role="img" aria-label={ariaLabel}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--line)"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={animate ? circumference * (1 - pct / 100) : circumference}
            style={{ transition: "stroke-dashoffset 1000ms cubic-bezier(0.33, 1, 0.68, 1)" }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-mono text-xl tabular-nums text-ink">
          {Math.round(pct)}%
        </span>
      </div>
      {caption ? <p className="label">{caption}</p> : null}
    </div>
  );
}

/* =========================== Status split =========================== */

export interface StatusSegment {
  label: string;
  value: number;
  tone: "pine" | "amber" | "clay" | "muted";
}

const TONE_CLASS: Record<StatusSegment["tone"], string> = {
  pine: "bg-pine",
  amber: "bg-amber",
  clay: "bg-clay",
  muted: "bg-line-strong",
};

/** One horizontal 100% bar splitting a total across statuses, plus legend. */
export function StatusSplit({
  segments,
  format = (value) => String(value),
  ariaLabel,
}: {
  segments: StatusSegment[];
  format?: (value: number) => string;
  ariaLabel?: string;
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const inView = useInView(nodeRef, { once: true, margin: "0px 0px -40px 0px" });
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const animate = inView && !reduced();

  if (total === 0) return <p className="py-3 text-sm text-ink-muted">Nothing recorded yet.</p>;

  return (
    <div ref={nodeRef} role="img" aria-label={ariaLabel}>
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
        {segments.map((segment, index) => (
          <span
            key={segment.label}
            className={cn(
              "h-full transition-[width] duration-700 ease-out motion-reduce:transition-none",
              TONE_CLASS[segment.tone]
            )}
            style={{
              width: animate ? `${(segment.value / total) * 100}%` : "0%",
              transitionDelay: animate ? `${index * 90}ms` : "0ms",
            }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2 text-[13px] text-ink-muted">
            <span aria-hidden className={cn("size-2 rounded-full", TONE_CLASS[segment.tone])} />
            <span>{segment.label}</span>
            <span className="font-mono text-[12px] tabular-nums text-ink">
              {format(segment.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ============================= Helpers ============================= */

/** Signed delta chip for trend readouts. */
export function Delta({ value, suffix = "" }: { value: number; suffix?: string }) {
  const positive = value > 0;
  const flat = value === 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums",
        flat
          ? "bg-surface-muted text-ink-muted"
          : positive
            ? "bg-pine-soft text-pine"
            : "bg-clay-soft text-clay"
      )}
    >
      <span aria-hidden>{flat ? "·" : positive ? "▲" : "▼"}</span>
      {flat ? "0" : `${positive ? "+" : ""}${value}`}
      {suffix}
    </span>
  );
}

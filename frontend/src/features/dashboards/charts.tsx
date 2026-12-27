"use client";

import { useMemo, useRef, useState } from "react";
import { useInView } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Dashboard chart primitives. Hand-rolled SVG/CSS so every mark uses the
 * paper/ink/pine tokens directly: no chart library, no gradients, no
 * glow. Every chart animates once when it enters the viewport and renders
 * its final state immediately under prefers-reduced-motion.
 */

const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

/* ------------------------------- Bar chart ------------------------------- */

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
}: {
  data: BarDatum[];
  format?: (value: number) => string;
  height?: number;
  ariaLabel?: string;
  emptyLabel?: string;
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const inView = useInView(nodeRef, { once: true, margin: "0px 0px -40px 0px" });
  const max = Math.max(1, ...data.map((d) => d.value));

  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-lg border border-dashed border-line text-sm text-ink-muted"
        style={{ height }}
      >
        {emptyLabel}
      </div>
    );
  }

  const animate = inView && !reduced();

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
                className="w-full rounded-t-[3px] bg-pine transition-[height] duration-500 ease-out motion-reduce:transition-none group-hover:bg-pine-deep"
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

/* ------------------------------ Line chart ------------------------------- */

export interface LinePoint {
  label: string;
  value: number;
  hint?: string;
}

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

  const geometry = useMemo(() => {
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
    const area = `${path} L100,100 L0,100 Z`;
    return { points, path, area, max };
  }, [data]);

  if (!geometry) {
    return (
      <div
        className="flex items-center justify-center rounded-lg border border-dashed border-line text-sm text-ink-muted"
        style={{ height }}
      >
        No data in this window yet.
      </div>
    );
  }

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
              style={{
                transition: "opacity 700ms ease 350ms",
                transitionDelay: animate ? "350ms" : "0ms",
              }}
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
            style={{
              transition: "stroke-dashoffset 900ms cubic-bezier(0.33, 1, 0.68, 1)",
            }}
          />
        </svg>

        {/* Hover targets: invisible columns that surface the exact value. */}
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
            style={{
              left: `${active.x}%`,
              top: `${active.y}%`,
              marginTop: -6,
            }}
          >
            {active.hint ?? format(active.value)}
          </span>
        ) : null}
      </div>
      <div className="mt-2 flex justify-between border-t border-line pt-2 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
        <span>{data[0]?.label}</span>
        {data.length > 2 ? <span className="hidden sm:inline">{data[Math.floor(data.length / 2)]?.label}</span> : null}
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}

/* ----------------------------- Radial gauge ------------------------------ */

export function RadialGauge({
  value,
  size = 104,
  caption,
  ariaLabel,
}: {
  value: number;
  size?: number;
  caption?: string;
  ariaLabel?: string;
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const inView = useInView(nodeRef, { once: true, margin: "0px 0px -40px 0px" });
  const pct = Math.min(100, Math.max(0, value));
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const animate = inView && !reduced();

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
            stroke="var(--pine)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={animate ? circumference * (1 - pct / 100) : circumference}
            style={{
              transition: "stroke-dashoffset 1000ms cubic-bezier(0.33, 1, 0.68, 1)",
            }}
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

/* ---------------------------- Status split bar --------------------------- */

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

/** One horizontal100% bar splitting a total across statuses, plus legend. */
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

  if (total === 0) {
    return <p className="py-3 text-sm text-ink-muted">Nothing recorded yet.</p>;
  }

  return (
    <div ref={nodeRef} role="img" aria-label={ariaLabel}>
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
        {segments.map((segment, index) => (
          <span
            key={segment.label}
            className={cn("h-full transition-[width] duration-700 ease-out motion-reduce:transition-none", TONE_CLASS[segment.tone])}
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
            <span className="font-mono text-[12px] tabular-nums text-ink">{format(segment.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------------------------------- Helpers -------------------------------- */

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

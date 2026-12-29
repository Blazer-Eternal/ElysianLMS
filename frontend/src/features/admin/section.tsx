"use client";

import type { ReactNode } from "react";
import { PageContainer, PageHeader } from "@/components/layout/page";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/**
 * The frame every admin section hangs off: one container, one header
 * rhythm, one metric tile, one panel surface. Section pages stay short
 * because the scaffold owns the repetition — a page only says what is
 * special about its own domain.
 */

export function AdminSection({
  eyebrow = "Admin",
  title,
  description,
  actions,
  children,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <PageContainer className={className}>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={actions}
      />
      <div className="mt-8 flex flex-col gap-6">{children}</div>
    </PageContainer>
  );
}

/* ------------------------------ Metrics ------------------------------ */

export function MetricGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-3 xl:grid-cols-4",
        className
      )}
    >
      {children}
    </div>
  );
}

/**
 * One stat. The gap-px trick above turns the grid into a hairline table,
 * so tiles share rules instead of each drawing its own box.
 */
export function Metric({
  label,
  value,
  hint,
  icon,
  tone = "neutral",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: IconName;
  tone?: "neutral" | "positive" | "attention" | "negative";
}) {
  const toneText =
    tone === "positive"
      ? "text-pine"
      : tone === "attention"
        ? "text-amber"
        : tone === "negative"
          ? "text-clay"
          : "text-ink";

  return (
    <div className="flex flex-col gap-1.5 bg-surface px-5 py-4 sm:px-6 sm:py-5">
      <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
        {icon ? <Icon name={icon} size={13} /> : null}
        {label}
      </span>
      <span className={cn("font-mono text-2xl leading-none font-medium tabular-nums", toneText)}>
        {value}
      </span>
      {hint ? (
        <span className="text-[13px] leading-5 text-ink-muted">{hint}</span>
      ) : null}
    </div>
  );
}

/* ------------------------------ Panels ------------------------------ */

export function ChartPanel({
  title,
  subtitle,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <Card className={cn("flex min-w-0 flex-col", className)}>
      <CardHeader title={title} subtitle={subtitle} action={action} />
      <CardBody className={cn("flex-1", bodyClassName)}>{children}</CardBody>
    </Card>
  );
}

/**
 * Honest placeholder for a domain whose backend lands in the next wave.
 * It states what arrives and shows what is already knowable today, so the
 * section reads as a working page rather than a broken link.
 */
export function WaveNotice({
  title,
  children,
  points = [],
}: {
  title: string;
  children: ReactNode;
  points?: string[];
}) {
  return (
    <div className="rounded-card border border-dashed border-line-strong bg-surface-muted px-5 py-5 sm:px-6">
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
        <Icon name="clock" size={13} />
        Next wave
      </p>
      <p className="mt-2 font-sans text-[15px] font-semibold text-ink">{title}</p>
      <div className="mt-1.5 text-sm leading-6 text-ink-muted">{children}</div>
      {points.length ? (
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
          {points.map((point) => (
            <li key={point} className="flex items-center gap-1.5 text-[13px] text-ink-muted">
              <span aria-hidden className="size-1 rounded-full bg-line-strong" />
              {point}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* ------------------------------- Tables ------------------------------ */

export interface AdminColumn<T> {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  /** Hide below this breakpoint (1 = always show). */
  hideBelow?: "sm" | "md" | "lg";
}

const HIDE_CLASS: Record<string, string> = {
  sm: "hidden sm:table-cell",
  md: "hidden md:table-cell",
  lg: "hidden lg:table-cell",
};

/** Plain, hairline-ruled table. No zebra, no hover wash beyond surface-muted. */
export function AdminTable<T>({
  columns,
  rows,
  rowKey,
  caption,
  emptyLabel = "Nothing to show here yet.",
}: {
  columns: AdminColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  caption: string;
  emptyLabel?: string;
}) {
  if (rows.length === 0) {
    return (
      <p className="px-1 py-6 text-center text-sm text-ink-muted">{emptyLabel}</p>
    );
  }

  return (
    <div className="-mx-1 overflow-x-auto">
      <table className="w-full min-w-[34rem] border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  "px-3 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted",
                  column.hideBelow ? HIDE_CLASS[column.hideBelow] : undefined
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b border-line last:border-0">
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn(
                    "px-3 py-3 text-sm text-ink",
                    column.hideBelow ? HIDE_CLASS[column.hideBelow] : undefined
                  )}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

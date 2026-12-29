"use client";

import { useMemo } from "react";
import Link from "next/link";
import { TrendLine, StatusSplit, type LinePoint, type StatusSegment } from "@/components/charts";
import { formatPrice } from "@/lib/utils";
import { shortDate, rangeLabel } from "@/features/admin/dashboard/types";
import type { AdminDashboard, AdminRange } from "@/types/dashboard";

/**
 * The money story for the window: net revenue as a drawn line, then
 * where that revenue sits by order state. The split doubles as the
 * reconciliation summary, because "pending" here is money the operator
 * still has to confirm by hand.
 */
export function RevenueChart({
  data,
  range,
}: {
  data: AdminDashboard;
  range: AdminRange;
}) {
  const points = useMemo<LinePoint[]>(
    () =>
      data.analytics.revenue.map((point) => ({
        label: shortDate(point.date),
        value: point.net,
        hint: `${point.date}: ${formatPrice(point.net)} net · ${formatPrice(point.refunded)} refunded`,
      })),
    [data.analytics.revenue]
  );

  const segments = useMemo<StatusSegment[]>(() => {
    const toneFor: Record<string, StatusSegment["tone"]> = {
      paid: "pine",
      pending: "amber",
      refunded: "clay",
      failed: "muted",
    };
    return Object.entries(data.ordersByStatus)
      .map(([label, bucket]) => ({
        label,
        value: bucket.amount,
        tone: toneFor[label] ?? "muted",
      }))
      .filter((segment) => segment.value > 0);
  }, [data.ordersByStatus]);

  const pendingCount = data.ordersByStatus.pending?.count ?? 0;

  return (
    <section className="rounded-card border border-line bg-surface px-5 py-5 sm:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-4">
        <div>
          <p className="label pb-1.5">Net revenue</p>
          <p className="text-[13px] text-ink-muted">
            Captured minus refunds · {rangeLabel(range)}
          </p>
        </div>
        <p className="font-mono text-lg tabular-nums text-ink">
          {formatPrice(data.revenue.net)}
        </p>
      </div>

      <TrendLine
        data={points}
        format={(value) => formatPrice(value)}
        height={150}
        ariaLabel="Net revenue over the selected range"
      />

      <div className="mt-5 border-t border-line pt-4">
        <div className="flex items-baseline justify-between gap-3 pb-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            By order state
          </p>
          {pendingCount > 0 ? (
            <Link href="/admin/orders" className="text-sm text-pine hover:text-pine-deep">
              {pendingCount} awaiting reconciliation
            </Link>
          ) : (
            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-pine">
              reconciled
            </span>
          )}
        </div>
        <StatusSplit
          segments={segments}
          format={(value) => formatPrice(value)}
          ariaLabel="Revenue by order status"
        />
      </div>
    </section>
  );
}

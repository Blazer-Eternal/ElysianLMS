"use client";

import { AdminGate } from "@/features/admin/admin-gate";
import {
  AdminSection,
  AdminTable,
  ChartPanel,
  Metric,
  MetricGrid,
  WaveNotice,
  type AdminColumn,
} from "@/features/admin/section";
import { useAdminDashboard } from "@/features/dashboards/queries";
import { useAdminOrders } from "@/features/admin/queries";
import { Badge, ErrorState, Skeleton } from "@/components/ui/primitives";
import { PieChart, type SliceDatum } from "@/components/charts";
import { toApiError } from "@/lib/api-client";
import { formatPrice, timeAgo } from "@/lib/utils";
import type { AdminOrder } from "@/types/admin";

/**
 * Money given back. Refunds run from the Orders console (one click,
 * audit note attached), so this page is the read side: what left the
 * platform, when, and which courses it came from.
 */

const COLUMNS: AdminColumn<AdminOrder>[] = [
  {
    key: "order",
    header: "Order",
    render: (row) => (
      <div className="min-w-0">
        <p className="truncate font-medium" title={row.course.title}>
          {row.course.title}
        </p>
        <p className="truncate text-[13px] text-ink-muted">
          #{row.id} · {row.user.name}
        </p>
      </div>
    ),
  },
  {
    key: "amount",
    header: "Amount",
    render: (row) => (
      <span className="font-mono tabular-nums text-clay">
        {formatPrice(row.amount)}
      </span>
    ),
  },
  {
    key: "refunded",
    header: "Refunded",
    render: (row) => (
      <span className="font-mono text-[13px] tabular-nums text-ink-muted">
        {row.refundedAt ? timeAgo(row.refundedAt) : "—"}
      </span>
    ),
    hideBelow: "sm",
  },
  {
    key: "gateway",
    header: "Gateway",
    render: (row) => <Badge tone="neutral">{row.gateway}</Badge>,
    hideBelow: "md",
  },
];

export default function AdminRefundsPage() {
  const dashboard = useAdminDashboard();
  const orders = useAdminOrders("refunded");
  const data = dashboard.data;
  const rows = orders.data ?? [];

  const gross = data ? data.revenue.paid + data.revenue.refunded : 0;
  const shareOfGross =
    data && gross > 0 ? (data.revenue.refunded / gross) * 100 : 0;

  const byCourse = rows.reduce<Record<string, number>>((acc, row) => {
    acc[row.course.title] = (acc[row.course.title] ?? 0) + row.amount;
    return acc;
  }, {});
  const courseSlices: SliceDatum[] = Object.entries(byCourse)
    .map(([label, value]) => ({ label, value, hint: formatPrice(value) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  return (
    <AdminGate>
      <AdminSection
        eyebrow="Financial management"
        title="Refunds"
        description="Every reversal with its reason in the audit trail. New refunds are issued from the Orders console."
      >
        {dashboard.isLoading || orders.isLoading ? (
          <div className="flex flex-col gap-6">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : dashboard.isError || !data ? (
          <ErrorState
            title={toApiError(dashboard.error).status === 403 ? "Admins only" : "Refund data unavailable"}
            description={toApiError(dashboard.error).message}
          />
        ) : (
          <>
            <MetricGrid>
              <Metric
                label="Refunded"
                value={formatPrice(data.revenue.refunded)}
                hint="returned to buyers, all time"
                icon="refresh"
              />
              <Metric
                label="Refund count"
                value={data.ordersByStatus.refunded?.count ?? 0}
                hint={`of ${
                  Object.values(data.ordersByStatus).reduce(
                    (sum, bucket) => sum + (bucket.count ?? 0),
                    0
                  )
                } orders placed`}
                icon="bag"
              />
              <Metric
                label="Share of gross"
                value={`${shareOfGross.toFixed(1)}%`}
                hint="refunds as a slice of everything settled"
                tone={shareOfGross > 10 ? "negative" : "positive"}
                icon="chart"
              />
              <Metric
                label="Net kept"
                value={formatPrice(data.revenue.net)}
                hint="gross minus everything returned"
                icon="money"
              />
            </MetricGrid>

            <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
              <ChartPanel
                title="Where refunds concentrate"
                subtitle="Refunded value by course, top six."
              >
                <PieChart
                  data={courseSlices}
                  centerLabel="refunded"
                  format={(value) => formatPrice(value)}
                  ariaLabel="Refunded amount by course"
                  size={156}
                  emptyLabel="No refunds have been issued."
                />
              </ChartPanel>

              <ChartPanel
                title="Refunded ledger"
                subtitle="Newest reversals first, each with its gateway."
                bodyClassName="px-3 py-3 sm:px-4"
              >
                <AdminTable
                  columns={COLUMNS}
                  rows={[...rows].sort(
                    (a, b) =>
                      +new Date(b.refundedAt ?? b.createdAt) -
                      +new Date(a.refundedAt ?? a.createdAt)
                  )}
                  rowKey={(row) => row.id}
                  caption="Refunded orders"
                  emptyLabel="No refunds have been issued."
                />
              </ChartPanel>
            </div>

            <WaveNotice
              title="Refund policy engine"
              points={[
                "Partial refunds (seat swaps, prorated cancellations)",
                "Policy window: auto-eligible within N days of purchase",
                "Refund reason codes attached to each reversal",
                "Instructor clawback: reversals draw down accrued payouts",
              ]}
            >
              Refunds today are full-amount, admin-initiated, and the
              enrollment they reverse is dropped server-side in the same
              transaction. Everything finer-grained waits for the payouts
              ledger, since a clawback without accruals would not balance.
            </WaveNotice>
          </>
        )}
      </AdminSection>
    </AdminGate>
  );
}

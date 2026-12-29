"use client";

import { useMemo } from "react";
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
import { StatusSplit, TrendLine, type LinePoint } from "@/components/charts";
import { toApiError } from "@/lib/api-client";
import { formatPrice, timeAgo } from "@/lib/utils";
import type { AdminOrder } from "@/types/admin";

/**
 * Settled money: every order that cleared, which gateway it cleared
 * through, and the net curve after refunds. Reconciliation actions
 * (confirm, fail, refund) live on Orders; this page is the read side.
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
    key: "gateway",
    header: "Gateway",
    render: (row) => <Badge tone="neutral">{row.gateway}</Badge>,
    hideBelow: "sm",
  },
  {
    key: "amount",
    header: "Amount",
    render: (row) => (
      <span className="font-mono tabular-nums">{formatPrice(row.amount)}</span>
    ),
  },
  {
    key: "settled",
    header: "Settled",
    render: (row) => (
      <span className="font-mono text-[13px] tabular-nums text-ink-muted">
        {row.paidAt ? timeAgo(row.paidAt) : "—"}
      </span>
    ),
    hideBelow: "md",
  },
  {
    key: "txn",
    header: "Transaction",
    render: (row) => (
      <span
        className="block max-w-36 truncate font-mono text-[12px] text-ink-muted"
        title={row.transactionId ?? undefined}
      >
        {row.transactionId ?? "not recorded"}
      </span>
    ),
    hideBelow: "lg",
  },
];

export default function AdminPaymentsPage() {
  const dashboard = useAdminDashboard();
  const orders = useAdminOrders("paid");
  const data = dashboard.data;

  const revenueSeries = useMemo<LinePoint[]>(() => {
    if (!data) return [];
    return data.analytics.revenue.map((point) => ({
      label: point.date.slice(5),
      value: point.net,
      hint: `${point.date}: ${formatPrice(point.net)} net`,
    }));
  }, [data]);

  const gatewaySplit = useMemo(() => {
    const rows = orders.data ?? [];
    const esewa = rows.filter((row) => row.gateway === "esewa").length;
    const khalti = rows.filter((row) => row.gateway === "khalti").length;
    return [
      { label: "eSewa", value: esewa, tone: "pine" as const },
      { label: "Khalti", value: khalti, tone: "amber" as const },
    ];
  }, [orders.data]);

  const paidCount = orders.data?.length ?? 0;

  return (
    <AdminGate>
      <AdminSection
        eyebrow="Financial management"
        title="Payments"
        description="Settled orders, gateway split and the net revenue curve. Confirming and refunding happens on Orders, one click away."
      >
        {dashboard.isLoading || orders.isLoading ? (
          <div className="flex flex-col gap-6">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : dashboard.isError || !data ? (
          <ErrorState
            title={toApiError(dashboard.error).status === 403 ? "Admins only" : "Payment data unavailable"}
            description={toApiError(dashboard.error).message}
          />
        ) : (
          <>
            <MetricGrid>
              <Metric
                label="Net revenue"
                value={formatPrice(data.revenue.net)}
                hint={`${formatPrice(data.revenue.paid)} gross, all time`}
                icon="money"
              />
              <Metric
                label="Awaiting reconciliation"
                value={formatPrice(data.revenue.pending)}
                hint="pending orders, not yet settled"
                tone={data.revenue.pending > 0 ? "attention" : "neutral"}
                icon="clock"
              />
              <Metric
                label="Refunded"
                value={formatPrice(data.revenue.refunded)}
                hint={`${data.ordersByStatus.refunded?.count ?? 0} of ${
                  Object.values(data.ordersByStatus).reduce(
                    (sum, bucket) => sum + (bucket.count ?? 0),
                    0
                  )
                } orders`}
                tone={data.revenue.refunded > 0 ? "negative" : "neutral"}
                icon="refresh"
              />
              <Metric
                label="Settled orders"
                value={paidCount}
                hint="loaded from the paid ledger"
                icon="bag"
              />
            </MetricGrid>

            <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
              <ChartPanel
                title="Net revenue"
                subtitle="Day by day, refunds already subtracted."
              >
                <TrendLine
                  data={revenueSeries}
                  format={(value) => formatPrice(value)}
                  ariaLabel="Net revenue trend"
                />
              </ChartPanel>

              <ChartPanel
                title="Gateway split"
                subtitle="Settled orders by the rail they came through."
              >
                <StatusSplit
                  segments={gatewaySplit}
                  ariaLabel="Settled orders by gateway"
                />
                {paidCount === 0 ? (
                  <p className="mt-4 text-[13px] text-ink-muted">
                    No settled orders yet, so the split has nothing to
                    divide.
                  </p>
                ) : null}
              </ChartPanel>
            </div>

            <ChartPanel
              title="Settled ledger"
              subtitle="Newest settled orders with their gateway reference."
              bodyClassName="px-3 py-3 sm:px-4"
            >
              <AdminTable
                columns={COLUMNS}
                rows={[...(orders.data ?? [])]
                  .sort(
                    (a, b) =>
                      +new Date(b.paidAt ?? b.createdAt) -
                      +new Date(a.paidAt ?? a.createdAt)
                  )
                  .slice(0, 20)}
                rowKey={(row) => row.id}
                caption="Settled orders"
                emptyLabel="No settled orders yet."
              />
            </ChartPanel>

            <WaveNotice
              title="Gateway webhooks & auto-reconciliation"
              points={[
                "eSewa/Khalti callbacks confirm orders without a human",
                "Transaction-id search across every status",
                "Daily settlement export (CSV) per gateway",
              ]}
            >
              Today an admin confirms a payment by hand against the
              gateway&apos;s own dashboard, which is why every order action
              writes an audit note. Webhooks remove that step entirely.
            </WaveNotice>
          </>
        )}
      </AdminSection>
    </AdminGate>
  );
}

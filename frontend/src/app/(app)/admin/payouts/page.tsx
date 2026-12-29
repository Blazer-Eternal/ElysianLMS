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
import { ErrorState, Skeleton } from "@/components/ui/primitives";
import { BarChart, type BarDatum } from "@/components/charts";
import { toApiError } from "@/lib/api-client";
import { formatPrice } from "@/lib/utils";

/**
 * What instructors have earned but not been paid. The accrual basis
 * (net revenue per instructor) is real today, read off the dashboard;
 * the settlement side (splits, thresholds, runs, clawbacks) needs the
 * ledger this wave is queuing.
 */

interface AccrualRow {
  name: string;
  courses: number;
  enrollments: number;
  revenue: number;
}

const COLUMNS: AdminColumn<AccrualRow>[] = [
  {
    key: "name",
    header: "Instructor",
    render: (row) => (
      <span className="block max-w-48 truncate font-medium" title={row.name}>
        {row.name}
      </span>
    ),
  },
  {
    key: "courses",
    header: "Courses",
    render: (row) => <span className="font-mono tabular-nums">{row.courses}</span>,
  },
  {
    key: "enrollments",
    header: "Enrolled",
    render: (row) => <span className="font-mono tabular-nums">{row.enrollments}</span>,
    hideBelow: "sm",
  },
  {
    key: "revenue",
    header: "Accrued (net)",
    render: (row) => (
      <span className="font-mono tabular-nums text-pine">
        {formatPrice(row.revenue)}
      </span>
    ),
    hideBelow: "md",
  },
];

export default function AdminPayoutsPage() {
  const dashboard = useAdminDashboard();
  const data = dashboard.data;

  const rows = useMemo<AccrualRow[]>(
    () => data?.analytics.topInstructors ?? [],
    [data]
  );

  const bars = useMemo<BarDatum[]>(
    () =>
      rows.slice(0, 8).map((row) => ({
        label: row.name.split(" ")[0] ?? row.name,
        value: row.revenue,
        hint: `${row.name}: ${formatPrice(row.revenue)} accrued`,
      })),
    [rows]
  );

  return (
    <AdminGate>
      <AdminSection
        eyebrow="Financial management"
        title="Instructor Payouts"
        description="Accrual first: what each instructor's work has earned in the window. Settlement runs arrive with the ledger."
      >
        {dashboard.isLoading ? (
          <div className="flex flex-col gap-6">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : dashboard.isError || !data ? (
          <ErrorState
            title={toApiError(dashboard.error).status === 403 ? "Admins only" : "Payout data unavailable"}
            description={toApiError(dashboard.error).message}
          />
        ) : (
          <>
            <MetricGrid>
              <Metric
                label="Accrued, net"
                value={formatPrice(data.revenue.net)}
                hint="platform net, the basis splits come off"
                icon="money"
              />
              <Metric
                label="Instructors earning"
                value={rows.length}
                hint="with revenue in this window"
                icon="book"
              />
              <Metric
                label="Top earner"
                value={rows.length ? formatPrice(rows[0].revenue) : "—"}
                hint={rows.length ? rows[0].name : "no instructor revenue yet"}
                icon="trophy"
              />
              <Metric
                label="Payouts issued"
                value="—"
                hint="no settlement ledger exists yet"
                tone="attention"
                icon="wallet"
              />
            </MetricGrid>

            <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
              <ChartPanel
                title="Accrual by instructor"
                subtitle="Net revenue generated in the selected window."
              >
                <BarChart
                  data={bars}
                  format={(value) => formatPrice(value)}
                  ariaLabel="Accrued revenue by instructor"
                  emptyLabel="No instructor revenue in this window."
                />
              </ChartPanel>

              <ChartPanel
                title="Accrual ledger"
                subtitle="Ranked by net revenue generated."
                bodyClassName="px-3 py-3 sm:px-4"
              >
                <AdminTable
                  columns={COLUMNS}
                  rows={[...rows].sort((a, b) => b.revenue - a.revenue).slice(0, 10)}
                  rowKey={(row) => row.name}
                  caption="Instructor accruals"
                  emptyLabel="No instructor revenue yet."
                />
              </ChartPanel>
            </div>

            <WaveNotice
              title="Settlement ledger & payout runs"
              points={[
                "Revenue split per course (platform share vs instructor share)",
                "Minimum threshold and payout schedule per instructor",
                "Run history: initiated, processing, settled, failed",
                "Clawbacks: refunds and fraud draw down the accrual",
                "Tax identity and payout method per instructor",
              ]}
            >
              Accrual without settlement is deliberately read-only: a
              "pay" button that moves no money would be theater. The
              ledger wave adds the split rules, the threshold and the run
              queue, and this page becomes the place they execute.
            </WaveNotice>
          </>
        )}
      </AdminSection>
    </AdminGate>
  );
}

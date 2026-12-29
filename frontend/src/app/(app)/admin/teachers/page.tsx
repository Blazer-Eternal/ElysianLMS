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
import { useAdminUsers } from "@/features/admin/queries";
import { useAdminDashboard } from "@/features/dashboards/queries";
import { Badge, ErrorState, Skeleton } from "@/components/ui/primitives";
import { toApiError } from "@/lib/api-client";
import { formatDate, formatPrice } from "@/lib/utils";
import type { AdminUser } from "@/types/admin";

/**
 * The teaching staff: who they are, when they joined, and — from the
 * dashboard's own ranking — who is actually carrying enrollment and
 * revenue this period.
 */

const COLUMNS: AdminColumn<AdminUser>[] = [
  {
    key: "name",
    header: "Instructor",
    render: (row) => (
      <div className="min-w-0">
        <p className="truncate font-medium" title={row.name}>
          {row.name}
        </p>
        <p className="truncate text-[13px] text-ink-muted" title={row.email}>
          {row.email}
        </p>
      </div>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (row) => (
      <Badge tone={row.isBanned ? "negative" : "positive"}>
        {row.isBanned ? "suspended" : "active"}
      </Badge>
    ),
  },
  {
    key: "joined",
    header: "Joined",
    render: (row) => (
      <span className="font-mono text-[13px] tabular-nums text-ink-muted">
        {formatDate(row.createdAt)}
      </span>
    ),
    hideBelow: "sm",
  },
];

interface InstructorRow {
  name: string;
  courses: number;
  enrollments: number;
  revenue: number;
}

const INSTRUCTOR_COLUMNS: AdminColumn<InstructorRow>[] = [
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
    header: "Revenue",
    render: (row) => (
      <span className="font-mono tabular-nums">{formatPrice(row.revenue)}</span>
    ),
    hideBelow: "md",
  },
];

export default function AdminTeachersPage() {
  const users = useAdminUsers();
  const dashboard = useAdminDashboard();

  const teachers = useMemo(
    () => (users.data ?? []).filter((user) => user.role === "teacher"),
    [users.data]
  );
  const topInstructors = dashboard.data?.analytics.topInstructors ?? [];
  const totals = dashboard.data?.totals;

  return (
    <AdminGate>
      <AdminSection
        eyebrow="User management"
        title="Teachers"
        description="The staff who build the catalog, ranked by what their work is earning this period."
      >
        {users.isLoading || dashboard.isLoading ? (
          <div className="flex flex-col gap-6">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : users.isError ? (
          <ErrorState
            title={toApiError(users.error).status === 403 ? "Admins only" : "Roster unavailable"}
            description={toApiError(users.error).message}
          />
        ) : (
          <>
            <MetricGrid>
              <Metric
                label="Instructors"
                value={teachers.length}
                hint={`${totals?.courses ?? 0} courses on the platform`}
                icon="book"
              />
              <Metric
                label="Suspended"
                value={teachers.filter((user) => user.isBanned).length}
                tone={teachers.some((user) => user.isBanned) ? "negative" : "neutral"}
                hint="banned from signing in"
                icon="shield"
              />
              <Metric
                label="Teaching revenue"
                value={formatPrice(dashboard.data?.revenue.net ?? 0)}
                hint="net of refunds, all time"
                icon="money"
              />
              <Metric
                label="Average rating"
                value={
                  (dashboard.data?.analytics.averageRating ?? 0) > 0
                    ? (dashboard.data?.analytics.averageRating ?? 0).toFixed(1)
                    : "—"
                }
                hint={`${totals?.reviews ?? 0} reviews written`}
                icon="star"
              />
            </MetricGrid>

            <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
              <ChartPanel
                title="Roster"
                subtitle={`${teachers.length} instructor account${teachers.length === 1 ? "" : "s"}.`}
                bodyClassName="px-3 py-3 sm:px-4"
              >
                <AdminTable
                  columns={COLUMNS}
                  rows={[...teachers].sort(
                    (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
                  )}
                  rowKey={(row) => row.id}
                  caption="Instructor accounts"
                  emptyLabel="No instructor accounts yet."
                />
              </ChartPanel>

              <ChartPanel
                title="Earning this period"
                subtitle="Ranked by net revenue in the selected dashboard window."
                bodyClassName="px-3 py-3 sm:px-4"
              >
                <AdminTable
                  columns={INSTRUCTOR_COLUMNS}
                  rows={topInstructors}
                  rowKey={(row) => row.name}
                  caption="Top instructors by revenue"
                  emptyLabel="No instructor revenue yet."
                />
              </ChartPanel>
            </div>

            <WaveNotice
              title="Payout runs belong to Instructor Payouts"
              points={["Accrual ledger", "Minimum threshold", "Run history"]}
            >
              Revenue here is gross platform income, not what an instructor
              is owed. Settlement math (splits, thresholds, payout runs)
              lands with the payouts ledger.
            </WaveNotice>
          </>
        )}
      </AdminSection>
    </AdminGate>
  );
}

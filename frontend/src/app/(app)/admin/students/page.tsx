"use client";

import { useMemo } from "react";
import { AdminGate } from "@/features/admin/admin-gate";
import {
  AdminSection,
  AdminTable,
  ChartPanel,
  Metric,
  MetricGrid,
  type AdminColumn,
} from "@/features/admin/section";
import { useAdminUsers } from "@/features/admin/queries";
import { useAdminDashboard } from "@/features/dashboards/queries";
import { Badge, ErrorState, Skeleton } from "@/components/ui/primitives";
import { toApiError } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";
import type { AdminUser } from "@/types/admin";

/**
 * The student body, read straight off the same roster as All Users but
 * framed for the question this page answers: how big is it, how fast is
 * it growing, who is suspended, and when did each person arrive.
 */

const COLUMNS: AdminColumn<AdminUser>[] = [
  {
    key: "name",
    header: "Student",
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

export default function AdminStudentsPage() {
  const users = useAdminUsers();
  const dashboard = useAdminDashboard();

  const students = useMemo(
    () => (users.data ?? []).filter((user) => user.role === "student"),
    [users.data]
  );
  const suspended = students.filter((user) => user.isBanned).length;
  const totals = dashboard.data?.totals;

  return (
    <AdminGate>
      <AdminSection
        eyebrow="User management"
        title="Students"
        description="Everyone learning on the platform. Role changes and removals live in All Users so every account action sits in one place."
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
                label="Students"
                value={students.length}
                hint={
                  totals
                    ? `${Math.round((students.length / Math.max(totals.users, 1)) * 100)}% of all accounts`
                    : "of all accounts"
                }
                icon="cap"
              />
              <Metric
                label="Suspended"
                value={suspended}
                hint={suspended === 0 ? "no bans in effect" : "banned from signing in"}
                tone={suspended > 0 ? "negative" : "neutral"}
                icon="shield"
              />
              <Metric
                label="New, 7 days"
                value={dashboard.data?.growth.signups7d ?? "—"}
                hint="signups across every role"
                icon="clock"
              />
              <Metric
                label="Enrollments"
                value={totals?.enrollments ?? "—"}
                hint="total course seats taken"
                icon="clipboard"
              />
            </MetricGrid>

            <ChartPanel
              title="Roster"
              subtitle={`${students.length} student account${students.length === 1 ? "" : "s"}, newest first.`}
              bodyClassName="px-3 py-3 sm:px-4"
            >
              <AdminTable
                columns={COLUMNS}
                rows={[...students].sort(
                  (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
                )}
                rowKey={(row) => row.id}
                caption="Student accounts"
                emptyLabel="No student accounts yet."
              />
            </ChartPanel>

            <p className="text-[13px] leading-5 text-ink-muted">
              Looking for a specific person?{" "}
              <a href="/admin/users" className="link-underline text-pine">
                All Users
              </a>{" "}
              carries search, role assignment and account removal.
            </p>
          </>
        )}
      </AdminSection>
    </AdminGate>
  );
}

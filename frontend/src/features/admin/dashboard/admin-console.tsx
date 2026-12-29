"use client";

import { useAdminDashboard } from "@/features/admin/dashboard/queries";
import { useRange } from "@/features/admin/dashboard/hooks/use-range";
import { PlatformOverview } from "@/features/admin/dashboard/components/PlatformOverview";
import { PlatformMetrics } from "@/features/admin/dashboard/components/PlatformMetrics";
import { RevenueChart } from "@/features/admin/dashboard/components/RevenueChart";
import { EnrollmentChart } from "@/features/admin/dashboard/components/EnrollmentChart";
import { PendingApprovals } from "@/features/admin/dashboard/components/PendingApprovals";
import { SystemHealth } from "@/features/admin/dashboard/components/SystemHealth";
import { RecentActivity } from "@/features/admin/dashboard/components/RecentActivity";
import {
  DashboardError,
  DashboardSkeleton,
} from "@/features/dashboards/dashboard-bits";

/**
 * The admin console: one query, one range, seven panels. Layout order
 * follows how an operator actually reads a control room: identity and
 * window (overview), vitals (metrics), then the two charts that say
 * whether the vitals are improving, then everything waiting on a
 * decision (approvals + health), then what just happened (activity).
 */
export function AdminConsole() {
  const { range, setRange } = useRange();
  const query = useAdminDashboard(range);

  if (query.isLoading) return <DashboardSkeleton />;
  if (query.isError || !query.data) {
    return <DashboardError error={query.error} onRetry={() => query.refetch()} />;
  }

  const data = query.data;

  return (
    <div className="flex flex-col gap-8">
      <PlatformOverview range={range} onRangeChange={setRange} />
      <PlatformMetrics data={data} />

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <RevenueChart data={data} range={range} />
        <EnrollmentChart data={data} range={range} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <PendingApprovals data={data} />
        <SystemHealth data={data} />
      </div>

      <RecentActivity data={data} />
    </div>
  );
}

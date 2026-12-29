"use client";

import { useMemo, useState } from "react";
import { AdminGate } from "@/features/admin/admin-gate";
import {
  AdminSection,
  ChartPanel,
  Metric,
  MetricGrid,
  AdminTable,
  type AdminColumn,
} from "@/features/admin/section";
import { useAdminDashboard } from "@/features/dashboards/queries";
import {
  BarChart,
  CurlyLine,
  LiveLine,
  PieChart,
  SpiralChart,
  TrendLine,
  type BarDatum,
  type LinePoint,
  type SliceDatum,
} from "@/components/charts";
import { ErrorState, Skeleton } from "@/components/ui/primitives";
import { toApiError } from "@/lib/api-client";
import { cn, formatPrice, formatDate } from "@/lib/utils";
import type { AdminRange, AdminDatePoint, AdminRevenuePoint } from "@/types/dashboard";

/**
 * The platform's numbers page. Six chart families live here on purpose:
 * each one answers a question the others answer badly — bars for volume,
 * a straight line for trend, a curve for momentum, a live window for "is
 * this still moving", a pie for share of a whole, a spiral for anything
 * that repeats.
 */

const RANGES: Array<{ key: AdminRange; label: string }> = [
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "90d", label: "90 days" },
  { key: "12m", label: "12 months" },
];

/** "Mar 14" for dense axes; the full date rides along in the hint. */
function shortDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function toBars(points: AdminDatePoint[], format?: (v: number) => string): BarDatum[] {
  return points.map((point) => ({
    label: shortDate(point.date),
    value: point.value,
    hint: format ? `${formatDate(point.date)}: ${format(point.value)}` : `${point.value}`,
  }));
}

function toLine(points: AdminDatePoint[], format?: (v: number) => string): LinePoint[] {
  return points.map((point) => ({
    label: shortDate(point.date),
    value: point.value,
    hint: format ? `${formatDate(point.date)}: ${format(point.value)}` : `${point.value}`,
  }));
}

/** Revenue arrives as gross/refunded/net triples; the trend plots net. */
function toNetLine(points: AdminRevenuePoint[]): LinePoint[] {
  return points.map((point) => ({
    label: shortDate(point.date),
    value: point.net,
    hint: `${formatDate(point.date)}: ${formatPrice(point.net)} net · ${formatPrice(point.refunded)} refunded`,
  }));
}

/** ISO weekday,0 = Sunday. Groups a flat series into a repeating cycle. */function byWeekday(points: AdminDatePoint[]): LinePoint[] {
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const buckets = Array.from({ length: 7 }, () => 0);
  points.forEach((point) => {
    const day = new Date(point.date).getDay();
    if (!Number.isNaN(day)) buckets[day] += point.value;
  });
  return buckets.map((value, index) => ({
    label: names[index] ?? String(index),
    value,
    hint: `${names[index]}: ${value}`,
  }));
}

interface TopCourseRow {
  id: number;
  title: string;
  enrollments: number;
  rating: number;
  revenue: number;
}

const TOP_COURSE_COLUMNS: AdminColumn<TopCourseRow>[] = [
  {
    key: "title",
    header: "Course",
    render: (row) => (
      <span className="block max-w-64 truncate font-medium" title={row.title}>
        {row.title}
      </span>
    ),
  },
  {
    key: "enrollments",
    header: "Enrolled",
    render: (row) => (
      <span className="font-mono tabular-nums">{row.enrollments}</span>
    ),
  },
  {
    key: "rating",
    header: "Rating",
    render: (row) => (
      <span className="font-mono tabular-nums">
        {row.rating > 0 ? row.rating.toFixed(1) : "—"}
      </span>
    ),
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

export default function AdminAnalyticsPage() {
  const [range, setRange] = useState<AdminRange>("30d");
  const query = useAdminDashboard(range);
  const data = query.data;

  const signupsByDay = useMemo(
    () => (data ? byWeekday(data.analytics.signups) : []),
    [data]
  );

  const courseMix: SliceDatum[] = useMemo(() => {
    if (!data) return [];
    const byStatus = data.totals.coursesByStatus;
    return Object.entries(byStatus)
      .map(([label, value]) => ({ label, value }))
      .filter((slice) => slice.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [data]);

  const orderMix: SliceDatum[] = useMemo(() => {
    if (!data) return [];
    return Object.entries(data.ordersByStatus)
      .map(([label, bucket]) => ({ label, value: bucket.count, hint: formatPrice(bucket.amount) }))
      .filter((slice) => slice.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [data]);

  return (
    <AdminGate>
      <AdminSection
        eyebrow="Overview"
        title="Analytics"
        description="Growth, revenue and mix for the whole platform. Every series answers to the range you pick."
        actions={
          <div
            className="flex w-fit flex-wrap gap-1 rounded-(--radius-control) border border-line bg-surface p-1"
            role="group"
            aria-label="Date range"
          >
            {RANGES.map((item) => {
              const active = item.key === range;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRange(item.key)}
                  className={cn(
                    "h-8 rounded-(--radius-control) px-3.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-pine text-paper"
                      : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        }
      >
        {query.isLoading ? (
          <div className="flex flex-col gap-6">
            <Skeleton className="h-24 w-full" />
            <div className="grid gap-6 lg:grid-cols-2">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
        ) : query.isError || !data ? (
          <ErrorState
            title={toApiError(query.error).status === 403 ? "Admins only" : "Analytics unavailable"}
            description={toApiError(query.error).message}
            action={
              <button
                type="button"
                onClick={() => query.refetch()}
                className="link-underline text-sm text-pine"
              >
                Try again
              </button>
            }
          />
        ) : (
          <>
            <MetricGrid>
              <Metric
                label="Net revenue"
                value={formatPrice(data.revenue.net)}
                hint={`${formatPrice(data.revenue.refunded)} refunded`}
                icon="money"
              />
              <Metric
                label="Enrollments"
                value={data.totals.enrollments}
                hint={`+${data.growth.enrollments7d} in the last 7 days`}
                icon="cap"
              />
              <Metric
                label="Signups"
                value={data.totals.users}
                hint={`+${data.growth.signups7d} in the last 7 days`}
                icon="users"
              />
              <Metric
                label="Active, 7 days"
                value={data.analytics.activeUsers7d}
                hint={`${data.analytics.completionRate}% course completion`}
                icon="pulse"
              />
            </MetricGrid>

            {/* Trend + momentum */}
            <div className="grid gap-6 lg:grid-cols-2">
              <ChartPanel
                title="Net revenue"
                subtitle={`Day by day across the last ${RANGES.find((r) => r.key === range)?.label}.`}
              >
                <TrendLine
                  data={toNetLine(data.analytics.revenue)}
                  format={(v) => formatPrice(v)}
                  ariaLabel="Net revenue trend"
                />
              </ChartPanel>

              <ChartPanel
                title="Enrollments"
                subtitle="Curved so the pace between points reads, not just the endpoints."
              >
                <CurlyLine
                  data={toLine(data.analytics.enrollments)}
                  ariaLabel="Enrollment trend"
                />
              </ChartPanel>
            </div>

            {/* Volume + live */}
            <div className="grid gap-6 lg:grid-cols-2">
              <ChartPanel
                title="New signups"
                subtitle="One bar per day in the selected range."
              >
                <BarChart
                  data={toBars(data.analytics.signups)}
                  ariaLabel="Daily signups"
                />
              </ChartPanel>

              <ChartPanel
                title="Enrollment stream"
                subtitle="Rolling window over the same series, advancing while you watch."
              >
                <LiveLine
                  data={toLine(data.analytics.enrollments)}
                  ariaLabel="Live enrollment stream"
                />
              </ChartPanel>
            </div>

            {/* Share of a whole + repeating cycle */}
            <div className="grid gap-6 lg:grid-cols-2">
              <ChartPanel
                title="Course mix"
                subtitle="How the catalog splits by publication state."
              >
                <PieChart
                  data={courseMix}
                  centerLabel="courses"
                  ariaLabel="Courses by status"
                  emptyLabel="No courses yet."
                />
              </ChartPanel>

              <ChartPanel
                title="Signups by weekday"
                subtitle="One turn per weekday, inner to outer, sized by volume."
              >
                <SpiralChart
                  data={signupsByDay}
                  ariaLabel="Signups by weekday"
                  emptyLabel="No signups in this window."
                />
              </ChartPanel>
            </div>

            {/* Ranking */}
            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              <ChartPanel
                title="Top courses"
                subtitle="Ranked by enrollment in the selected range."
                bodyClassName="px-3 py-3 sm:px-4"
              >
                <AdminTable
                  columns={TOP_COURSE_COLUMNS}
                  rows={data.analytics.topCourses as TopCourseRow[]}
                  rowKey={(row) => row.id}
                  caption="Top courses by enrollment"
                  emptyLabel="No enrollments in this window."
                />
              </ChartPanel>

              <ChartPanel title="Order states" subtitle="Everything that has ever been ordered.">
                <PieChart
                  data={orderMix}
                  centerLabel="orders"
                  ariaLabel="Orders by status"
                  size={156}
                  emptyLabel="No orders yet."
                />
              </ChartPanel>
            </div>
          </>
        )}
      </AdminSection>
    </AdminGate>
  );
}

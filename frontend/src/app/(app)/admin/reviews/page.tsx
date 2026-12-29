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

/**
 * What students thought, at the only granularity the API exposes: the
 * platform-wide counts from the dashboard and each course's own rating.
 * Individual review text lives behind the course it belongs to, which
 * is also why moderation has to wait for its own endpoint.
 */

interface RatedCourse {
  id: number;
  title: string;
  enrollments: number;
  rating: number;
  revenue: number;
}

const COLUMNS: AdminColumn<RatedCourse>[] = [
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
    key: "rating",
    header: "Rating",
    render: (row) => (
      <span className="font-mono tabular-nums">
        {row.rating > 0 ? `${row.rating.toFixed(1)} / 5` : "unrated"}
      </span>
    ),
  },
  {
    key: "enrollments",
    header: "Enrolled",
    render: (row) => <span className="font-mono tabular-nums">{row.enrollments}</span>,
    hideBelow: "sm",
  },
];

export default function AdminReviewsPage() {
  const dashboard = useAdminDashboard();
  const data = dashboard.data;

  const ratingBars = useMemo<BarDatum[]>(() => {
    if (!data) return [];
    return data.analytics.topCourses
      .filter((course) => course.rating > 0)
      .slice(0, 10)
      .map((course) => ({
        label: course.title.length > 10 ? `${course.title.slice(0, 9)}…` : course.title,
        value: Number(course.rating.toFixed(1)),
        hint: `${course.title}: ${course.rating.toFixed(1)} / 5`,
      }));
  }, [data]);

  const rated = useMemo(
    () => (data?.analytics.topCourses ?? []).filter((course) => course.rating > 0),
    [data]
  );

  return (
    <AdminGate>
      <AdminSection
        eyebrow="Academic management"
        title="Course Reviews"
        description="Ratings across the catalog: what the platform averages, and which courses carry it."
      >
        {dashboard.isLoading ? (
          <div className="flex flex-col gap-6">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : dashboard.isError || !data ? (
          <ErrorState
            title={toApiError(dashboard.error).status === 403 ? "Admins only" : "Reviews unavailable"}
            description={toApiError(dashboard.error).message}
          />
        ) : (
          <>
            <MetricGrid>
              <Metric
                label="Reviews written"
                value={data.totals.reviews}
                hint="across every enrolled course"
                icon="star"
              />
              <Metric
                label="Platform average"
                value={
                  data.analytics.averageRating > 0
                    ? `${data.analytics.averageRating.toFixed(1)} / 5`
                    : "—"
                }
                hint={
                  data.analytics.averageRating >= 4
                    ? "students are recommending"
                    : data.analytics.averageRating > 0
                      ? "room to improve"
                      : "no reviews yet"
                }
                tone={
                  data.analytics.averageRating >= 4
                    ? "positive"
                    : data.analytics.averageRating > 0
                      ? "attention"
                      : "neutral"
                }
                icon="trophy"
              />
              <Metric
                label="Courses rated"
                value={rated.length}
                hint={`of ${data.totals.courses} in the catalog`}
                icon="book"
              />
              <Metric
                label="Completion"
                value={`${data.analytics.completionRate}%`}
                hint="reviews follow finished courses"
                icon="checklist"
              />
            </MetricGrid>

            <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
              <ChartPanel
                title="Rating by course"
                subtitle="Top enrolled courses that have collected at least one review."
              >
                <BarChart
                  data={ratingBars}
                  ariaLabel="Course ratings"
                  format={(value) => `${value} / 5`}
                  emptyLabel="No course has been reviewed yet."
                />
              </ChartPanel>

              <ChartPanel
                title="Rated courses"
                subtitle="Ranked by enrollment among the rated."
                bodyClassName="px-3 py-3 sm:px-4"
              >
                <AdminTable
                  columns={COLUMNS}
                  rows={[...rated]
                    .sort((a, b) => b.enrollments - a.enrollments)
                    .slice(0, 8)}
                  rowKey={(row) => row.id}
                  caption="Courses with ratings"
                  emptyLabel="No ratings yet."
                />
              </ChartPanel>
            </div>

            <p className="text-[13px] leading-5 text-ink-muted">
              Ratings shown here are course-level aggregates updated when a
              student reviews a course they completed. Review text itself
              is read per course.
            </p>

            <WaveNotice
              title="Review moderation queue"
              points={[
                "Flag, hide or remove a single review platform-wide",
                "Reported-review triage with the reporter's note",
                "Rating distribution (1 to 5 star histogram) per period",
              ]}
            >
              Reviews are stored per course and the API only reads them
              through that course, so there is no platform-wide list to
              moderate yet. The reporting wave adds the flattened review
              feed this page&apos;s queue needs.
            </WaveNotice>
          </>
        )}
      </AdminSection>
    </AdminGate>
  );
}

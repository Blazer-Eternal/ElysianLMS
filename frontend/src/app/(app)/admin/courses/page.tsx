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
import { useCourseModeration } from "@/features/admin/mutations";
import { ConfirmAction } from "@/features/teaching/confirm";
import { Badge, ErrorState, Skeleton } from "@/components/ui/primitives";
import { StatusSplit, type StatusSegment } from "@/components/charts";
import { toApiError } from "@/lib/api-client";
import { formatDate, formatPrice } from "@/lib/utils";
import type { ReviewQueueCourse } from "@/types/dashboard";

/**
 * The catalog under moderation. Two lists do the work: what a teacher
 * has submitted and is waiting on, and what the platform has flagged
 * for having no content behind it. Both carry the same status endpoint
 * the owner uses, so a decision here is the real thing, not a mirror.
 */

const STATUS_TONE: Record<string, StatusSegment["tone"]> = {
  published: "pine",
  pending: "amber",
  rejected: "clay",
  draft: "muted",
  archived: "muted",
};

const QUEUE_COLUMNS: AdminColumn<ReviewQueueCourse>[] = [
  {
    key: "title",
    header: "Submitted",
    render: (row) => (
      <div className="min-w-0">
        <p className="truncate font-medium" title={row.title}>
          {row.title}
        </p>
        <p className="truncate text-[13px] text-ink-muted">
          {row.teacherName} · {row.sections} sections, {row.lessons} lessons
        </p>
      </div>
    ),
  },
  {
    key: "price",
    header: "Price",
    render: (row) => (
      <span className="font-mono tabular-nums">{formatPrice(row.price)}</span>
    ),
    hideBelow: "sm",
  },
  {
    key: "updated",
    header: "Updated",
    render: (row) => (
      <span className="font-mono text-[13px] tabular-nums text-ink-muted">
        {formatDate(row.updatedAt)}
      </span>
    ),
    hideBelow: "md",
  },
  {
    key: "ready",
    header: "Ready",
    render: (row) => (
      <Badge tone={row.publishReady ? "positive" : "attention"}>
        {row.publishReady ? "publishable" : "incomplete"}
      </Badge>
    ),
  },
];

interface FlaggedCourse {
  id: number;
  title: string;
  status: string;
}

const FLAG_COLUMNS: AdminColumn<FlaggedCourse>[] = [
  {
    key: "title",
    header: "Course",
    render: (row) => (
      <span className="block max-w-56 truncate font-medium" title={row.title}>
        {row.title}
      </span>
    ),
  },
  {
    key: "status",
    header: "State",
    render: (row) => <Badge tone="neutral">{row.status}</Badge>,
    hideBelow: "sm",
  },
];

export default function AdminCoursesPage() {
  const dashboard = useAdminDashboard();
  const moderation = useCourseModeration();
  const data = dashboard.data;

  const segments = useMemo<StatusSegment[]>(() => {
    if (!data) return [];
    return Object.entries(data.totals.coursesByStatus).map(([label, value]) => ({
      label,
      value,
      tone: STATUS_TONE[label] ?? "muted",
    }));
  }, [data]);

  return (
    <AdminGate>
      <AdminSection
        eyebrow="Academic management"
        title="Courses"
        description="Everything the catalog holds, split by state. The review queue is where a submission becomes a course students can buy."
      >
        {dashboard.isLoading ? (
          <div className="flex flex-col gap-6">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-72 w-full" />
          </div>
        ) : dashboard.isError || !data ? (
          <ErrorState
            title={toApiError(dashboard.error).status === 403 ? "Admins only" : "Catalog unavailable"}
            description={toApiError(dashboard.error).message}
          />
        ) : (
          <>
            <MetricGrid>
              <Metric
                label="Courses"
                value={data.totals.courses}
                hint={`${data.totals.coursesByStatus.published ?? 0} live for students`}
                icon="book"
              />
              <Metric
                label="Awaiting review"
                value={data.reviewQueue.length}
                hint="submitted by instructors"
                tone={data.reviewQueue.length > 0 ? "attention" : "neutral"}
                icon="inbox"
              />
              <Metric
                label="Flagged, no content"
                value={data.riskFlags.emptyContentCourses.length}
                hint="published or pending with zero lessons"
                tone={data.riskFlags.emptyContentCourses.length > 0 ? "negative" : "neutral"}
                icon="alert"
              />
              <Metric
                label="Average rating"
                value={
                  data.analytics.averageRating > 0
                    ? data.analytics.averageRating.toFixed(1)
                    : "—"
                }
                hint={`${data.totals.reviews} reviews`}
                icon="star"
              />
            </MetricGrid>

            <ChartPanel title="Catalog states" subtitle="Every course, one share of the whole.">
              <StatusSplit segments={segments} ariaLabel="Courses by status" />
            </ChartPanel>

            <ChartPanel
              title="Review queue"
              subtitle="Publish moves a course live immediately; reject returns it to its owner with the platform's decision on record."
              bodyClassName="px-3 py-3 sm:px-4"
            >
              <AdminTable
                columns={[
                  ...QUEUE_COLUMNS,
                  {
                    key: "actions",
                    header: "Decision",
                    render: (row: ReviewQueueCourse) => (
                      <span className="flex flex-wrap items-center gap-1">
                        <ConfirmAction
                          label="Publish"
                          confirmLabel="Publish now"
                          icon="check"
                          disabled={moderation.setStatus.isPending}
                          onConfirm={() =>
                            moderation.setStatus.mutateAsync({
                              id: row.id,
                              status: "published",
                            })
                          }
                        />
                        <ConfirmAction
                          label="Reject"
                          confirmLabel="Reject"
                          icon="close"
                          disabled={moderation.setStatus.isPending}
                          onConfirm={() =>
                            moderation.setStatus.mutateAsync({
                              id: row.id,
                              status: "rejected",
                            })
                          }
                        />
                      </span>
                    ),
                    hideBelow: "sm" as const,
                  },
                ]}
                rows={data.reviewQueue}
                rowKey={(row) => row.id}
                caption="Courses awaiting a publishing decision"
                emptyLabel="The review queue is clear."
              />
            </ChartPanel>

            {data.riskFlags.emptyContentCourses.length > 0 ? (
              <ChartPanel
                title="Flagged: no content"
                subtitle="These are visible to students while holding zero lessons. Unpublishing stops the bleed until the owner fills them."
                bodyClassName="px-3 py-3 sm:px-4"
              >
                <AdminTable
                  columns={[
                    ...FLAG_COLUMNS,
                    {
                      key: "actions",
                      header: "Action",
                      render: (row: FlaggedCourse) => (
                        <ConfirmAction
                          label="Unpublish"
                          confirmLabel="Move to draft"
                          icon="eye"
                          disabled={moderation.setStatus.isPending}
                          onConfirm={() =>
                            moderation.setStatus.mutateAsync({
                              id: row.id,
                              status: "draft",
                            })
                          }
                        />
                      ),
                    },
                  ]}
                  rows={data.riskFlags.emptyContentCourses}
                  rowKey={(row) => row.id}
                  caption="Courses flagged for empty content"
                />
              </ChartPanel>
            ) : null}

            <WaveNotice
              title="Full catalog table & bulk actions"
              points={[
                "Every course in any state, paginated (the public list only shows published)",
                "Rejection notes composed per decision and echoed to the owner",
                "Bulk publish, archive and category moves",
              ]}
            >
              Decisions above already run through the real status
              endpoint. What is missing is the listing behind them: the
              only course list the API exposes to anyone is the published
              catalog, so drafts and archived courses appear here only
              when the dashboard flags them.
            </WaveNotice>
          </>
        )}
      </AdminSection>
    </AdminGate>
  );
}

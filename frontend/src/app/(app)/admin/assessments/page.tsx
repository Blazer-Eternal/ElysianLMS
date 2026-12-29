"use client";

import { AdminGate } from "@/features/admin/admin-gate";
import {
  AdminSection,
  ChartPanel,
  Metric,
  MetricGrid,
  WaveNotice,
} from "@/features/admin/section";
import { useAdminDashboard } from "@/features/dashboards/queries";
import { RadialGauge } from "@/components/charts";
import { Badge, ErrorState, Skeleton } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icon";
import { toApiError } from "@/lib/api-client";

/**
 * Assessments today are quizzes nested inside courses: authored by the
 * owner, attempted by the student, graded automatically. What does not
 * exist is the platform view over all of them, so this page carries the
 * one number the dashboard really owns (completion) and states plainly
 * what the next wave has to read from.
 */

const TODAY = [
  {
    icon: "checklist" as const,
    title: "Quizzes are authored per course",
    detail:
      "Owners build them inside the teaching workspace, attached to lessons, with auto-graded answers.",
  },
  {
    icon: "cap" as const,
    title: "Attempts are recorded per student",
    detail:
      "Each submission stores the score against the attempt, visible to the student and the course staff.",
  },
  {
    icon: "shield" as const,
    title: "Grading is automatic",
    detail:
      "No manual pass step: the answer key decides, and the attempt is final once submitted.",
  },
];

export default function AdminAssessmentsPage() {
  const dashboard = useAdminDashboard();
  const data = dashboard.data;

  return (
    <AdminGate>
      <AdminSection
        eyebrow="Academic management"
        title="Assessments"
        description="How the platform measures whether a course actually landed: completion today, attempt analytics next."
      >
        {dashboard.isLoading ? (
          <div className="flex flex-col gap-6">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : dashboard.isError || !data ? (
          <ErrorState
            title={toApiError(dashboard.error).status === 403 ? "Admins only" : "Assessment data unavailable"}
            description={toApiError(dashboard.error).message}
          />
        ) : (
          <MetricGrid>
            <Metric
              label="Completion rate"
              value={`${data.analytics.completionRate}%`}
              hint="lessons finished per enrolled course"
              tone={
                data.analytics.completionRate >= 60
                  ? "positive"
                  : data.analytics.completionRate >= 30
                    ? "attention"
                    : "negative"
              }
              icon="checklist"
            />
            <Metric
              label="Active learners, 7d"
              value={data.analytics.activeUsers7d}
              hint="the population being assessed"
              icon="pulse"
            />
            <Metric
              label="Enrollments"
              value={data.totals.enrollments}
              hint="seats that can sit an assessment"
              icon="clipboard"
            />
            <Metric
              label="Catalog"
              value={data.totals.courses}
              hint="courses that may carry quizzes"
              icon="book"
            />
          </MetricGrid>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <ChartPanel
            title="Course completion"
            subtitle="The one assessment number the platform owns today, across every enrollment."
            bodyClassName="flex items-center justify-center py-8"
          >
            <RadialGauge
              value={data?.analytics.completionRate ?? 0}
              size={148}
              caption="lessons finished"
              ariaLabel="Platform completion rate"
            />
          </ChartPanel>

          <ChartPanel title="How assessment works today" subtitle="Enforced, not aspirational.">
            <ul className="flex flex-col gap-4">
              {TODAY.map((item) => (
                <li key={item.title} className="flex gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-ink-muted">
                    <Icon name={item.icon} size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{item.title}</p>
                    <p className="text-[13px] leading-5 text-ink-muted">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </ChartPanel>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="info">teacher-scoped today</Badge>
          <span className="text-[13px] leading-5 text-ink-muted">
            Quiz authoring and attempt reads sit behind course-staff
            guards: the platform cannot list attempts across courses
            without a new endpoint.
          </span>
        </div>

        <WaveNotice
          title="Platform-wide attempt analytics"
          points={[
            "Attempts per course with pass and fail rates",
            "Question-level difficulty: which items everyone misses",
            "Flunked-assessment churn: attempts before a student drops",
            "Median time-to-submit per quiz",
          ]}
        >
          The data already exists on every attempt row; what is missing
          is an aggregation endpoint that reads across courses. That
          lands with the reporting wave, and this page becomes its home.
        </WaveNotice>
      </AdminSection>
    </AdminGate>
  );
}

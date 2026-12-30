"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/auth-provider";
import { useTeacherDashboard } from "@/features/dashboards/queries";
import {
  DashboardError,
  DashboardSkeleton,
} from "@/features/dashboards/dashboard-bits";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { Thumb } from "@/components/ui/thumb";
import { TrendLine } from "@/components/charts";
import CountUp from "@/components/bits/count-up";
import { useToast } from "@/components/providers/toast-provider";
import { apiClient, toApiError } from "@/lib/api-client";
import { formatPrice, timeAgo } from "@/lib/utils";
import { COURSE_STATUS_TONE } from "@/constants/status";
import type { ApiEnvelope } from "@/types/api";
import type { CourseStatus } from "@/types/course";
import type { TeacherAnalytics, TeacherCourse, TeacherDashboard } from "@/types/dashboard";

/** Ring palette for the enrollment donut; cycles through design tokens. */
const RING_COLORS = ["var(--pine)", "var(--amber)", "var(--clay)", "var(--pine-deep)", "var(--line-strong)"];

/** The five course states, in pipeline order, each with its own tone. */
const PIPELINE_STATES: Array<{ key: keyof TeacherDashboard["summary"]; label: string; color: string }> = [
  { key: "published", label: "Published", color: "var(--pine)" },
  { key: "pending", label: "In review", color: "var(--amber)" },
  { key: "draft", label: "Draft", color: "var(--line-strong)" },
  { key: "rejected", label: "Rejected", color: "var(--clay)" },
  { key: "archived", label: "Archived", color: "var(--ink-muted)" },
];

export function TeacherDashboard() {
  const { user } = useAuth();
  const query = useTeacherDashboard();
  const router = useRouter();
  const { push } = useToast();
  const queryClient = useQueryClient();

  const createCourse = useMutation({
    mutationFn: async () => {
      const response = await apiClient.post<ApiEnvelope<{ id: number }>>("/course", {
        title: "Untitled course",
      });
      return response.data.data!.id;
    },
    onSuccess: (courseId) => {
      router.push(`/teaching/${courseId}`);
    },
    onError: (error) => {
      push(toApiError(error).message, "error");
    },
  });

  if (query.isLoading) return <DashboardSkeleton />;
  if (query.isError || !query.data) {
    return <DashboardError error={query.error} onRetry={() => query.refetch()} />;
  }

  const data = query.data;
  const canCreate = user?.role === "teacher" || user?.role === "admin";
  const firstName = user?.name.split(" ")[0] ?? "there";

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["dashboard", "teacher"] });
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Studio header: action-first, no shared page-head component */}
      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="min-w-0">
          <p className="label pb-2.5">Teaching studio</p>
          <h1 className="font-display text-3xl font-semibold text-ink sm:text-[2.35rem]">
            Your courses, {firstName}
          </h1>
          <p className="mt-2 max-w-xl text-[15px] leading-6 text-ink-muted">
            Outline, publish and staff your courses, then watch where students
            lose points.
          </p>
        </div>
        {canCreate ? (
          <Button
            iconStart="plus"
            loading={createCourse.isPending}
            onClick={() => createCourse.mutate()}
          >
            New course
          </Button>
        ) : null}
      </header>

      {/* Studio KPIs: the six numbers a teacher checks every day */}
      <StudioMetrics data={data} />

      {/* Production pipeline: every course state on one track */}
      <StatusPipeline summary={data.summary} />

      {/* Trend charts: enrollment momentum and captured revenue */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-card border border-line bg-surface px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-5">
            <div>
              <p className="label pb-2">Enrollments</p>
              <h2 className="font-display text-lg font-semibold text-ink">
                Daily joins, last 30 days
              </h2>
            </div>
            <p className="font-mono text-lg tabular-nums text-ink">
              <CountUp
                to={data.analytics.enrollmentTrend.reduce((sum, point) => sum + point.value, 0)}
                duration={1}
              />
            </p>
          </div>
          <TrendLine
            data={data.analytics.enrollmentTrend.map((point) => ({
              label: shortDate(point.date),
              value: point.value,
            }))}
            ariaLabel="Daily enrollments over the last 30 days"
          />
        </section>

        <section className="rounded-card border border-line bg-surface px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-5">
            <div>
              <p className="label pb-2">Revenue</p>
              <h2 className="font-display text-lg font-semibold text-ink">
                Captured daily, last 30 days
              </h2>
            </div>
            <p className="font-mono text-lg tabular-nums text-ink">
              {formatPrice(
                data.analytics.revenueTrend.reduce((sum, point) => sum + point.value, 0)
              )}
            </p>
          </div>
          <TrendLine
            data={data.analytics.revenueTrend.map((point) => ({
              label: shortDate(point.date),
              value: point.value,
              hint: formatPrice(point.value),
            }))}
            format={(value) => formatPrice(value)}
            ariaLabel="Daily captured revenue over the last 30 days"
          />
        </section>
      </div>

      {/* Analytics row: enrollment donut + quiz pass rates */}
      <div className="grid gap-6 md:grid-cols-2">
        <EnrollmentDonut
          courses={data.courses}
          totalEnrollments={data.summary.totalEnrollments}
        />

        <Card>
          <CardHeader title="Quiz pass rates" subtitle="Attempts and pass marks per quiz" />
          <div className="px-5 sm:px-6">
            {data.quizAnalytics.quizzes.length === 0 ? (
              <p className="py-6 text-sm text-ink-muted">
                No quizzes have attempts yet.
              </p>
            ) : (
              <ul className="flex flex-col">
                {data.quizAnalytics.quizzes.slice(0, 6).map((quiz) => (
                  <li key={quiz.quizId} className="border-t border-line py-3.5 first:border-t-0 first:pt-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate text-sm font-medium text-ink">
                        {quiz.title}
                      </span>
                      <span className="shrink-0 font-mono text-sm tabular-nums text-pine">
                        {Math.round(quiz.passRate)}%
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full bg-pine"
                        style={{ width: `${Math.round(quiz.passRate)}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[13px] text-ink-muted">
                      {quiz.passed}/{quiz.attempts} passed · avg {Math.round(quiz.averageScore)}% ·{" "}
                      {quiz.students} {quiz.students === 1 ? "student" : "students"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.65fr_1fr]">
        {/* Courses table */}
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader
              title="Courses"
              subtitle="Ordered by last update"
              action={
                <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                  {data.courses.length} total
                </span>
              }
            />
            {data.courses.length === 0 ? (
              <EmptyState
                icon="book"
                title="No courses yet"
                description="Create a course, add sections and lessons, then submit it for review."
                action={
                  canCreate ? (
                    <Button
                      size="sm"
                      iconStart="plus"
                      loading={createCourse.isPending}
                      onClick={() => createCourse.mutate()}
                    >
                      New course
                    </Button>
                  ) : undefined
                }
                className="m-5 sm:m-6"
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-160 text-left">
                  <thead>
                    <tr className="border-b border-line">
                      <th className="label px-6 py-3 font-normal">Course</th>
                      <th className="label px-3 py-3 font-normal">Status</th>
                      <th className="label px-3 py-3 text-right font-normal">Learners</th>
                      <th className="label px-3 py-3 text-right font-normal">Rating</th>
                      <th className="label px-3 py-3 text-right font-normal">Lessons</th>
                      <th className="label px-6 py-3 font-normal" />
                    </tr>
                  </thead>
                  <tbody>
                    {data.courses.map((course) => (
                      <tr
                        key={course.id}
                        className="border-b border-line transition-colors last:border-b-0 hover:bg-surface-muted/60"
                      >
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <Thumb url={course.thumbnailUrl} title={course.title} category={null} size="sm" />
                            <div className="min-w-0">
                              <Link
                                href={`/teaching/${course.id}`}
                                className="link-underline block truncate text-sm font-medium text-ink"
                              >
                                {course.title}
                              </Link>
                              <span className="block text-[13px] text-ink-muted">
                                {course.isOwner ? "Owner" : "Staff"} · updated{" "}
                                {timeAgo(course.updatedAt)}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3.5">
                          <Badge tone={COURSE_STATUS_TONE[course.status as CourseStatus] ?? "neutral"}>
                            {course.status}
                          </Badge>
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono text-sm tabular-nums text-ink">
                          {course.enrollments}
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono text-sm tabular-nums text-ink">
                          {course.reviewCount > 0 ? (
                            <span className="inline-flex items-center gap-1 text-amber">
                              <Icon name="star" size={13} />
                              {course.reviewAverage.toFixed(1)}
                            </span>
                          ) : (
                            <span className="text-ink-muted">—</span>
                          )}
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono text-sm tabular-nums text-ink">
                          {course.lessons}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <ButtonLink
                            href={`/teaching/${course.id}`}
                            variant="quiet"
                            size="sm"
                            iconEnd="arrow-right"
                          >
                            Open
                          </ButtonLink>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Weakest questions */}
          <Card>
            <CardHeader
              title="Weakest questions"
              subtitle="Highest wrong-answer rate, from real attempts"
            />
            <div className="px-5 sm:px-6">
              {data.quizAnalytics.weakestQuestions.length === 0 ? (
                <p className="py-6 text-sm text-ink-muted">
                  No question has been answered yet. Data appears after the
                  first quiz submissions.
                </p>
              ) : (
                <ul className="flex flex-col">
                  {data.quizAnalytics.weakestQuestions.map((question) => (
                    <li
                      key={question.questionId}
                      className="flex items-start gap-4 border-t border-line py-3.5 first:border-t-0 first:pt-4"
                    >
                      <span className="shrink-0 font-mono text-sm tabular-nums text-clay">
                        {Math.round(question.wrongRate)}%
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-ink">{question.questionText}</span>
                        <span className="block text-[13px] text-ink-muted">
                          {question.quizTitle} · {question.wrong} of {question.answers} wrong
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          <TopCourses courses={data.analytics.topCourses} />

          <Card>
            <CardHeader title="Recent enrollments" subtitle="Last 10 across your courses" />
            <div className="px-5 sm:px-6">
              {data.recentEnrollments.length === 0 ? (
                <p className="py-6 text-sm text-ink-muted">
                  No enrollments yet. They appear here the moment a student joins.
                </p>
              ) : (
                <ul className="flex flex-col">
                  {data.recentEnrollments.map((enrollment) => (
                    <li
                      key={enrollment.id}
                      className="flex items-center gap-3 border-t border-line py-3 first:border-t-0 first:pt-4"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">
                          {enrollment.userName}
                        </span>
                        <span className="block truncate text-[13px] text-ink-muted">
                          {enrollment.courseTitle}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                        {timeAgo(enrollment.enrolledAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>

          <button
            type="button"
            onClick={() => invalidate()}
            className="flex items-center justify-center gap-2 rounded-(--radius-control) border border-line py-2.5 text-[13px] text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            <Icon name="refresh" size={14} />
            Refresh analytics
          </button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------- studio metrics ---------------------------- */

/** Short "Dec 3" label for an ISO date (YYYY-MM-DD). */
function shortDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/** The six numbers a teacher checks every morning, counted up on entry. */
function StudioMetrics({ data }: { data: TeacherDashboard }) {
  const analytics = data.analytics;
  const items: Array<{ label: string; value: number; suffix?: string; decimals?: number }> = [
    { label: "Students", value: data.summary.totalStudents },
    { label: "Enrollments", value: data.summary.totalEnrollments },
    { label: "Completion", value: analytics.completionRate, suffix: "%" },
    { label: "Avg. rating", value: analytics.averageRating, decimals: 1 },
    { label: "Quiz pass rate", value: analytics.passRate, suffix: "%" },
    { label: "Active this week", value: analytics.activeStudents7d },
  ];

  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
      {items.map((item) => (
        <div key={item.label} className="border-t border-ink pt-3.5">
          <dd className="font-mono text-[1.6rem] leading-none tabular-nums text-ink">
            <CountUp to={item.value} duration={0.9} suffix={item.suffix} decimals={item.decimals} />
          </dd>
          <dt className="label pt-2.5">{item.label}</dt>
        </div>
      ))}
    </dl>
  );
}

/* ------------------------------ top courses ---------------------------- */

/** Best performing courses by real enrollment, with completion + revenue. */
function TopCourses({ courses }: { courses: TeacherAnalytics["topCourses"] }) {
  if (courses.length === 0) return null;

  const max = Math.max(1, ...courses.map((course) => course.enrollments));

  return (
    <Card>
      <CardHeader title="Top courses" subtitle="By enrollment across your catalog" />
      <div className="px-5 sm:px-6">
        <ul className="flex flex-col">
          {courses.map((course, index) => (
            <li key={course.id} className="border-t border-line py-3.5 first:border-t-0 first:pt-4">
              <div className="flex items-baseline justify-between gap-3">
                <Link
                  href={`/teaching/${course.id}`}
                  className="link-underline flex min-w-0 items-baseline gap-2 text-sm font-medium text-ink"
                >
                  <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="truncate">{course.title}</span>
                </Link>
                <span className="shrink-0 font-mono text-[13px] tabular-nums text-ink">
                  {course.enrollments}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-pine transition-[width] duration-700 ease-out motion-reduce:transition-none"
                  style={{ width: `${Math.round((course.enrollments / max) * 100)}%` }}
                />
              </div>
              <p className="mt-1.5 flex flex-wrap gap-x-3 text-[13px] text-ink-muted">
                <span>{course.percent}% avg completion</span>
                <span className="inline-flex items-center gap-1 text-amber">
                  <Icon name="star" size={12} />
                  {course.rating.toFixed(1)}
                </span>
                <span className="font-mono tabular-nums">{formatPrice(course.revenue)}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

/* --------------------------- status pipeline ---------------------------- */

/**
 * One track showing where every managed course sits, from draft to
 * published, with the cohort numbers underneath. Replaces the generic
 * stat strip: this is the teacher's actual production line.
 */
function StatusPipeline({ summary }: { summary: TeacherDashboard["summary"] }) {
  const total = summary.totalCourses;

  if (total === 0) {
    return (
      <div className="rounded-card border border-dashed border-line-strong px-5 py-6 text-sm text-ink-muted">
        No courses yet. Create one, add sections and lessons, then submit it
        for review.
      </div>
    );
  }

  return (
    <section className="rounded-card border border-line bg-surface px-5 py-5 sm:px-6">
      <div className="flex items-baseline justify-between gap-4 pb-3.5">
        <p className="label">Production pipeline</p>
        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
          {summary.totalCourses} {summary.totalCourses === 1 ? "course" : "courses"}
        </p>
      </div>

      {/* Segmented track */}
      <div
        role="img"
        aria-label={PIPELINE_STATES.map((state) => `${state.label}: ${summary[state.key]}`).join(", ")}
        className="flex h-2.5 w-full gap-px overflow-hidden rounded-full bg-surface-muted"
      >
        {PIPELINE_STATES.filter((state) => summary[state.key] > 0).map((state) => (
          <div
            key={state.key}
            className="h-full first:rounded-l-full last:rounded-r-full"
            style={{
              width: `${(summary[state.key] / total) * 100}%`,
              background: state.color,
            }}
          />
        ))}
      </div>

      {/* Legend with counts */}
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2.5">
        {PIPELINE_STATES.map((state) => (
          <li key={state.key} className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: state.color }}
            />
            <span className="text-[13px] text-ink-muted">{state.label}</span>
            <span className="font-mono text-[13px] tabular-nums text-ink">
              {summary[state.key]}
            </span>
          </li>
        ))}
      </ul>

      {/* Cohort numbers under the line */}
      <dl className="mt-4 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-line bg-line">
        {[
          ["Students", summary.totalStudents],
          ["Enrollments", summary.totalEnrollments],
          ["Lessons", summary.totalLessons],
        ].map(([label, value]) => (
          <div key={String(label)} className="bg-surface px-4 py-3">
            <dd className="font-mono text-lg leading-none tabular-nums text-ink">{value}</dd>
            <dt className="label pt-2">{label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* --------------------------- enrollment donut ---------------------------- */

/**
 * Enrollment share per course as a segmented ring with a legend, the
 * reference's radial chart built from real counts. Hides itself when no
 * course has enrollments yet.
 */
function EnrollmentDonut({
  courses,
  totalEnrollments,
}: {
  courses: TeacherCourse[];
  totalEnrollments: number;
}) {
  const withStudents = courses
    .filter((course) => course.enrollments > 0)
    .sort((a, b) => b.enrollments - a.enrollments);

  if (totalEnrollments === 0 || withStudents.length === 0) {
    return (
      <Card>
        <CardHeader title="Enrollments by course" subtitle="Where your students are" />
        <div className="px-5 sm:px-6">
          <EmptyState
            icon="users"
            title="No enrollments yet"
            description="Enrollment counts per course appear here as soon as students join."
            className="border-solid py-8"
          />
        </div>
      </Card>
    );
  }

  const size = 150;
  const stroke = 20;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = withStudents.reduce((sum, course) => sum + course.enrollments, 0);

  const segments = withStudents.map((course, index) => {
    const fraction = course.enrollments / total;
    const startFraction =
      withStudents
        .slice(0, index)
        .reduce((sum, item) => sum + item.enrollments, 0) / total;
    return {
      course,
      color: RING_COLORS[index % RING_COLORS.length],
      dash: fraction * circumference,
      offset: -startFraction * circumference,
      share: Math.round(fraction * 100),
    };
  });

  return (
    <Card>
      <CardHeader title="Enrollments by course" subtitle="Where your students are" />
      <div className="flex flex-col gap-5 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
        <div className="relative shrink-0 self-center">
          <svg width={size} height={size} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--surface-muted)"
              strokeWidth={stroke}
            />
            {segments.map((segment) => (
              <circle
                key={segment.course.id}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth={stroke}
                strokeDasharray={`${segment.dash} ${circumference - segment.dash}`}
                strokeDashoffset={segment.offset}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="font-mono text-2xl leading-none tabular-nums text-ink">{total}</p>
            <p className="label mt-1">students</p>
          </div>
        </div>

        <ul className="flex min-w-0 flex-1 flex-col gap-2.5">
          {segments.map((segment) => (
            <li key={segment.course.id} className="flex items-center gap-2.5">
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: segment.color }}
              />
              <Link
                href={`/teaching/${segment.course.id}`}
                className="link-underline min-w-0 flex-1 truncate text-sm text-ink"
              >
                {segment.course.title}
              </Link>
              <span className="shrink-0 font-mono text-[13px] tabular-nums text-ink-muted">
                {segment.course.enrollments} · {segment.share}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

"use client";

import Link from "next/link";
import { useAuth } from "@/features/auth/auth-provider";
import { useStudentDashboard } from "@/features/dashboards/queries";
import { useCatalog } from "@/features/catalog/queries";
import { CourseRows } from "@/features/learning/course-rows";
import {
  DashboardError,
  DashboardSkeleton,
  StatStrip,
} from "@/features/dashboards/dashboard-bits";
import { PageHeader } from "@/components/layout/page";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { EmptyState, ProgressBar, Skeleton } from "@/components/ui/primitives";
import { Thumb } from "@/components/ui/thumb";
import { formatPrice, timeAgo } from "@/lib/utils";
import type { StudentCourseSummary } from "@/types/dashboard";

/**
 * Student dashboard in the reference's shape: continue-learning cards
 * with real progress first, then catalog suggestions the student is not
 * enrolled in, then the full enrollment list. The right rail carries the
 * headline tiles, quiz performance and reviews still waiting.
 */
export function StudentDashboard() {
  const { user } = useAuth();
  const query = useStudentDashboard();

  if (query.isLoading) return <DashboardSkeleton />;
  if (query.isError || !query.data) {
    return <DashboardError error={query.error} onRetry={() => query.refetch()} />;
  }

  const data = query.data;
  const firstName = user?.name.split(" ")[0] ?? "there";

  const inProgress = data.courses.filter(
    (course) => course.percent > 0 && course.percent < 100
  );
  const enrolledIds = new Set(data.courses.map((course) => course.id));

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Student"
        title={`Welcome back, ${firstName}`}
        description="Your enrollments, the lesson you left open, and what is waiting on you."
        actions={
          <ButtonLink href="/courses" variant="secondary" iconEnd="arrow-right">
            Browse courses
          </ButtonLink>
        }
      />

      {data.pendingOrder ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-amber/40 bg-amber-soft px-5 py-4">
          <div className="flex items-start gap-3">
            <Icon name="clock" size={18} className="mt-0.5 text-amber" />
            <div>
              <p className="text-sm font-medium text-ink">
                Payment pending for “{data.pendingOrder.course.title}”
              </p>
              <p className="mt-0.5 text-[13px] text-ink-muted">
                Order #{data.pendingOrder.id} · {formatPrice(data.pendingOrder.amount)} ·
                awaiting confirmation
              </p>
            </div>
          </div>
          <ButtonLink href="/orders" variant="secondary" size="sm">
            View orders
          </ButtonLink>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        {/* Left column: continue learning, suggestions, enrollments */}
        <div className="flex flex-col gap-6">
          {inProgress.length > 0 ? (
            <section>
              <div className="flex items-end justify-between gap-4 pb-4">
                <div>
                  <p className="label pb-2">Continue learning</p>
                  <h2 className="font-display text-xl font-semibold text-ink">
                    Pick up where you stopped
                  </h2>
                </div>
                <Link
                  href="/my-learning"
                  className="text-sm text-pine hover:text-pine-deep"
                >
                  All enrollments
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {inProgress.map((course) => (
                  <ContinueCard
                    key={course.id}
                    course={course}
                    resumeLessonId={
                      data.continueLearning?.courseId === course.id
                        ? data.continueLearning.lessonId
                        : null
                    }
                  />
                ))}
              </div>
            </section>
          ) : null}

          <SuggestionGrid enrolledIds={enrolledIds} hasEnrollments={data.courses.length > 0} />

          {data.courses.length > 0 ? (
            <Card>
              <CardHeader
                title="Enrollments"
                subtitle="Every course you are enrolled in"
                action={
                  <Link href="/my-learning" className="text-sm text-pine hover:text-pine-deep">
                    Open my learning
                  </Link>
                }
              />
              <div className="px-5 sm:px-6">
                <CourseRows courses={data.courses} />
              </div>
            </Card>
          ) : inProgress.length === 0 ? (
            <EmptyState
              icon="book"
              title="No enrollments yet"
              description="Courses you enroll in show up here with their progress and a resume point."
              action={
                <ButtonLink href="/courses" size="sm" iconEnd="arrow-right">
                  Browse the catalog
                </ButtonLink>
              }
            />
          ) : null}
        </div>

        {/* Right rail: headline tiles, quizzes, reviews */}
        <div className="flex flex-col gap-6">
          <StatStrip
            className="lg:grid-cols-2"
            items={[
              { label: "Enrolled", value: data.summary.enrolled },
              { label: "Completed", value: data.summary.completed },
              { label: "In progress", value: data.summary.inProgress },
              {
                label: "Avg. progress",
                value: `${data.summary.averageProgress}%`,
                note: "across active courses",
              },
            ]}
          />

          <Card>
            <CardHeader title="Quiz performance" subtitle="All attempts across your courses" />
            <CardBody className="pt-5">
              <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-line bg-line">
                {[
                  ["Attempts", String(data.quizSummary.totalAttempts)],
                  ["Passed", String(data.quizSummary.passedAttempts)],
                  ["Avg. score", `${data.quizSummary.averageScore}%`],
                ].map(([label, value]) => (
                  <div key={label} className="bg-surface px-3 py-3 text-center">
                    <p className="font-mono text-xl leading-none tabular-nums text-ink">{value}</p>
                    <p className="label mt-1.5">{label}</p>
                  </div>
                ))}
              </div>

              {data.recentAttempts.length > 0 ? (
                <ul className="mt-4 flex flex-col">
                  {data.recentAttempts.map((attempt) => (
                    <li
                      key={attempt.id}
                      className="flex items-center gap-3 border-t border-line py-3 first:border-t-0 first:pt-0"
                    >
                      <span
                        aria-hidden
                        className={
                          attempt.passed
                            ? "flex size-7 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine"
                            : "flex size-7 shrink-0 items-center justify-center rounded-full bg-clay-soft text-clay"
                        }
                      >
                        <Icon name={attempt.passed ? "check" : "close"} size={13} strokeWidth={2.2} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">
                          {attempt.quizTitle}
                        </span>
                        <span className="block truncate text-[13px] text-ink-muted">
                          {attempt.courseTitle} · {timeAgo(attempt.submittedAt)}
                        </span>
                      </span>
                      <span
                        className={
                          "shrink-0 font-mono text-sm tabular-nums " +
                          (attempt.passed ? "text-pine" : "text-clay")
                        }
                      >
                        {attempt.score}%
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-ink-muted">
                  No quiz attempts yet. Scores appear after your first submission.
                </p>
              )}
            </CardBody>
          </Card>

          {data.unreviewedCourses.length > 0 ? (
            <Card>
              <CardHeader
                title="Reviews waiting on you"
                subtitle="One review per finished course"
              />
              <div className="px-5 sm:px-6">
                <ul className="flex flex-col">
                  {data.unreviewedCourses.map((course) => (
                    <li
                      key={course.id}
                      className="flex items-center gap-3 border-t border-line py-3.5 first:border-t-0 first:pt-4"
                    >
                      <Thumb url={course.thumbnailUrl} title={course.title} size="sm" />
                      <span className="min-w-0 flex-1">
                        <Link
                          href={`/courses/${course.id}#reviews`}
                          className="link-underline truncate text-sm font-medium text-ink"
                        >
                          {course.title}
                        </Link>
                      </span>
                      <ButtonLink
                        href={`/courses/${course.id}#reviews`}
                        variant="secondary"
                        size="sm"
                        iconEnd="arrow-right"
                      >
                        Review
                      </ButtonLink>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ------------------------- continue learning card ------------------------- */

function ContinueCard({
  course,
  resumeLessonId,
}: {
  course: StudentCourseSummary;
  resumeLessonId: number | null;
}) {
  const href =
    resumeLessonId !== null
      ? `/learn/${course.id}?lesson=${resumeLessonId}`
      : `/learn/${course.id}`;

  return (
    <div className="flex flex-col rounded-card border border-line bg-surface p-5">
      <p className="label">In progress</p>
      <h3 className="mt-2 font-display text-lg leading-snug font-semibold text-ink">
        <Link href={`/courses/${course.id}`} className="link-underline">
          {course.title}
        </Link>
      </h3>

      <div className="mt-4 flex items-center gap-3">
        <ProgressBar value={course.percent} className="flex-1" />
        <span className="font-mono text-xs tabular-nums text-ink-muted">{course.percent}%</span>
      </div>
      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
        {course.completedLessons} of {course.totalLessons} lessons
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5">
        <ButtonLink href={href} size="sm" iconStart="play">
          Resume
        </ButtonLink>
        <span className="text-[13px] text-ink-muted">
          enrolled {timeAgo(course.enrolledAt)}
        </span>
      </div>
    </div>
  );
}

/* ---------------------------- catalog suggestions --------------------------- */

/**
 * Newest published courses the student is not enrolled in. Real catalog
 * data; hides itself when everything is enrolled or the API is down.
 */
function SuggestionGrid({
  enrolledIds,
  hasEnrollments,
}: {
  enrolledIds: Set<number>;
  hasEnrollments: boolean;
}) {
  const query = useCatalog({ page: 1, category: null });

  if (query.isError) return null;

  const courses = (query.data?.courses ?? [])
    .filter((course) => !enrolledIds.has(course.id))
    .slice(0, 4);

  if (query.isLoading) {
    return (
      <section>
        <div className="pb-4">
          <p className="label pb-2">Up next</p>
          <h2 className="font-display text-xl font-semibold text-ink">
            Published courses you have not started
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="rounded-card border border-line bg-surface p-5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-3 h-5 w-56" />
              <Skeleton className="mt-3 h-4 w-40" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (courses.length === 0) return null;

  return (
    <section>
      <div className="flex items-end justify-between gap-4 pb-4">
        <div>
          <p className="label pb-2">Up next</p>
          <h2 className="font-display text-xl font-semibold text-ink">
            {hasEnrollments
              ? "Published courses you have not started"
              : "Start with the catalog"}
          </h2>
        </div>
        <Link href="/courses" className="text-sm text-pine hover:text-pine-deep">
          Browse all
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {courses.map((course) => (
          <Link
            key={course.id}
            href={`/courses/${course.id}`}
            className="group flex flex-col rounded-card border border-line bg-surface p-5 transition-colors hover:border-line-strong"
          >
            <p className="label">{course.category?.name ?? "Course"}</p>
            <h3 className="mt-2 font-display text-lg leading-snug font-semibold text-ink">
              <span className="link-underline">{course.title}</span>
            </h3>
            <p className="mt-1.5 text-[13px] text-ink-muted">
              {course.teacher?.name ?? "Instructor"}
            </p>
            <p className="mt-4 flex items-center justify-between border-t border-line pt-3.5 text-[13px]">
              <span className="text-ink-muted">
                {course.price === 0 ? "Free" : formatPrice(course.price)}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-widest text-pine transition-colors group-hover:text-pine-deep">
                View
              </span>
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

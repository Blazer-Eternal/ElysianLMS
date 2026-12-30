"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth-provider";
import { useStudentDashboard } from "@/features/dashboards/queries";
import { useMyCertificates } from "@/features/certificates/queries";
import { BarChart } from "@/components/charts";
import {
  activityBars,
  bucketByDay,
  currentStreak,
  hoursLabel,
  type ActivityRange,
} from "@/features/dashboards/study-metrics";
import {
  AchievementsPanel,
  NotificationsPanel,
  RecommendedPanel,
  SavedPanel,
  SubjectsPanel,
} from "@/features/home/home-panels";
import CountUp from "@/components/bits/count-up";
import Magnet from "@/components/bits/magnet";
import RubberSegment from "@/components/bits/rubber-segment";
import SplitText from "@/components/bits/split-text";
import { ButtonLink } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/ui/icon";
import { EmptyState, ProgressBar, Skeleton } from "@/components/ui/primitives";
import { Thumb } from "@/components/ui/thumb";
import { cn, timeAgo } from "@/lib/utils";
import type { UpcomingActivity } from "@/types/dashboard";

/** The clock never pushes changes; the value is read during render. */
const subscribeClock = () => () => {};

function greetingNow(): string {
  const hour = new Date().getHours();
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function todayNow(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

const UPCOMING_ICON: Record<UpcomingActivity["kind"], IconName> = {
  quiz: "target",
  order: "clock",
  review: "pencil",
  course: "book",
  notification: "bell",
};

/**
 * The student's personal learning environment. It answers three questions
 * in order: what have I achieved, what am I learning now, what do I do
 * next. Every number is derived from tracked activity (lessons completed,
 * quiz attempts, certificates) — nothing here is decorative.
 */
export function StudentHome() {
  const { user } = useAuth();
  const router = useRouter();
  const dashboard = useStudentDashboard();
  const certificates = useMyCertificates();

  // The desk belongs to students; teachers and admins get their console.
  useEffect(() => {
    if (user && user.role !== "student") router.replace("/dashboard");
  }, [user, router]);

  // Time-of-day values read as an external store: the server snapshot is
  // empty, the real greeting lands right after hydration, and there is
  // never a setState-in-effect or a hydration mismatch.
  const greeting = useSyncExternalStore(subscribeClock, greetingNow, () => "");
  const today = useSyncExternalStore(subscribeClock, todayNow, () => "");

  const [range, setRange] = useState<ActivityRange>("day");

  const data = dashboard.data;
  const firstName = user?.name.split(" ")[0] ?? "there";

  const events = useMemo(() => data?.studyEvents ?? [], [data]);
  const dayBuckets = useMemo(() => bucketByDay(events), [events]);
  const streak = useMemo(() => currentStreak(dayBuckets), [dayBuckets]);
  const totalMinutes = useMemo(
    () => events.reduce((sum, event) => sum + event.minutes, 0),
    [events]
  );
  const activity = useMemo(() => activityBars(events, range), [events, range]);

  const inProgress = data?.courses.filter((course) => course.percent < 100) ?? [];
  const finished = data?.courses.filter((course) => course.percent >= 100) ?? [];
  const resume = data?.continueLearning ?? null;
  const upcoming = data?.upcomingActivities ?? [];
  const overview = data?.overview;

  const summaryLine =
    data === undefined
      ? ""
      : data.courses.length === 0
        ? "Your desk is set up. Pick a course and the progress lands here."
        : [
            inProgress.length > 0
              ? `${inProgress.length} ${inProgress.length === 1 ? "course" : "courses"} in progress`
              : `${finished.length} finished`,
            streak > 0 ? `${streak}-day streak` : null,
            upcoming.length > 0 ? `${upcoming.length} waiting on you` : null,
          ]
            .filter(Boolean)
            .join(" · ");

  if (user && user.role !== "student") return null;

  return (
    <div className="flex flex-col gap-7">
      {/* ------------------------- Personal greeting ------------------------ */}
      <header className="rounded-card border border-line bg-surface px-6 py-7 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div className="min-w-0">
            <p className="label pb-3">{today || "Your desk"}</p>
            <SplitText
              tag="h1"
              text={greeting ? `${greeting}, ${firstName}.` : `Welcome, ${firstName}.`}
              trigger="load"
              splitType="words"
              effect="rise"
              delay={45}
              duration={0.9}
              textAlign="left"
              className="font-display text-[clamp(1.9rem,4vw,2.6rem)] leading-tight font-semibold text-ink"
            />
            {summaryLine ? (
              <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] leading-6 text-ink-muted">
                {summaryLine}
              </p>
            ) : null}
          </div>

          <Magnet padding={55} magnetStrength={5} maxOffset={7} scale={1.03}>
            {resume ? (
              <ButtonLink
                href={`/learn/${resume.courseId}?lesson=${resume.lessonId}`}
                size="lg"
                iconStart="play"
              >
                Continue learning
              </ButtonLink>
            ) : (
              <ButtonLink href="/courses" size="lg" iconEnd="arrow-right">
                Browse courses
              </ButtonLink>
            )}
          </Magnet>
        </div>

        {/* Compact, actionable payment notice */}
        {data?.pendingOrder ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-(--radius-control) border border-amber/40 bg-amber-soft px-4 py-3">
            <p className="flex items-center gap-2.5 text-sm text-ink">
              <Icon name="clock" size={16} className="text-amber" />
              <span>
                Payment pending for{" "}
                <span className="font-medium">“{data.pendingOrder.course.title}”</span>
                <span className="ml-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                  order #{data.pendingOrder.id}
                </span>
              </span>
            </p>
            <ButtonLink href="/orders" variant="secondary" size="sm">
              View orders
            </ButtonLink>
          </div>
        ) : null}
      </header>

      {/* --------------------------- Learning overview ---------------------- */}
      {dashboard.isLoading ? (
        <Skeleton className="h-24 w-full" />
      ) : overview ? (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
          <Metric label="Enrolled">
            <CountUp to={overview.enrolledCourses} duration={0.9} />
          </Metric>
          <Metric label="In progress">
            <CountUp to={overview.inProgressCourses} duration={0.9} />
          </Metric>
          <Metric label="Completion" accent>
            <CountUp to={overview.averageProgress} suffix="%" duration={1.1} />
          </Metric>
          <Metric label="Study time">
            {totalMinutes >= 60 ? (
              <CountUp
                to={Math.round((totalMinutes / 60) * 10) / 10}
                decimals={1}
                suffix="h"
                duration={1.2}
              />
            ) : (
              <CountUp to={totalMinutes} suffix="m" duration={1.2} />
            )}
          </Metric>
          <Metric label="Streak" accent>
            <CountUp to={streak} suffix="d" duration={0.9} />
          </Metric>
          <Metric label="Lessons completed">
            <CountUp to={overview.lessonsCompleted} duration={1} />
          </Metric>
          <Metric label="Quizzes attempted">
            <CountUp to={overview.quizzesAttempted} duration={1} />
          </Metric>
          <Metric label="Avg. quiz score">
            <CountUp to={overview.averageQuizScore} suffix="%" duration={1.1} />
          </Metric>
          <Metric label="Certificates">
            <CountUp to={overview.certificatesEarned} duration={0.9} />
          </Metric>
          <Metric label="Quizzes pending">
            <CountUp to={overview.pendingQuizzes} duration={0.9} />
          </Metric>
        </dl>
      ) : null}

      {/* --------------------------- Continue learning ---------------------- */}
      {dashboard.isLoading ? (
        <Skeleton className="h-44 w-full" />
      ) : resume ? (
        <section className="rounded-card border border-pine/30 bg-pine-soft">
          <div className="grid gap-5 p-6 sm:p-7 md:grid-cols-[auto_1fr_auto] md:items-center">
            <Thumb
              url={resume.courseThumbnailUrl}
              title={resume.courseTitle}
              category={null}
              size="lg"
              className="hidden md:flex"
            />
            <div className="min-w-0">
              <p className="label pb-2 text-pine">Continue learning</p>
              <h2 className="font-display text-2xl leading-snug font-semibold text-ink">
                <Link href={`/learn/${resume.courseId}?lesson=${resume.lessonId}`} className="link-underline">
                  {resume.courseTitle}
                </Link>
              </h2>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
                <span>{resume.sectionTitle}</span>
                <Icon name="chevron-right" size={13} className="opacity-60" />
                <span className="font-medium text-ink">{resume.lessonTitle}</span>
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
                <ProgressBar value={resume.percent} className="min-w-32 flex-1" />
                <span className="font-mono text-xs tabular-nums text-ink-muted">
                  {resume.percent}% complete
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                  {resume.completedLessons}/{resume.totalLessons} lessons
                </span>
              </div>
              <p className="mt-2 text-[13px] text-ink-muted">
                Next up: <span className="font-medium text-ink">{resume.lessonTitle}</span>
                {resume.lastActivityAt ? ` · last studied ${timeAgo(resume.lastActivityAt)}` : ""}
              </p>
            </div>

            <div className="flex flex-col items-stretch gap-2 md:items-end">
              <Magnet padding={50} magnetStrength={5} maxOffset={6} scale={1.03}>
                <ButtonLink
                  href={`/learn/${resume.courseId}?lesson=${resume.lessonId}`}
                  iconStart="play"
                  size="lg"
                >
                  Resume
                </ButtonLink>
              </Magnet>
              <Link
                href={`/courses/${resume.courseId}`}
                className="text-center text-[13px] text-pine hover:text-pine-deep md:text-right"
              >
                Course details
              </Link>
            </div>
          </div>
        </section>
      ) : data && data.courses.length > 0 && inProgress.length === 0 ? (
        <section className="rounded-card border border-pine/30 bg-pine-soft px-6 py-6 sm:px-8">
          <p className="label pb-2 text-pine">All caught up</p>
          <h2 className="font-display text-xl font-semibold text-ink">
            Every enrolled course is finished.
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted">
            Certificates for completed courses are in your collection.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <ButtonLink href="/certificates" iconStart="trophy">
              View certificates
            </ButtonLink>
            <ButtonLink href="/courses" variant="secondary" iconEnd="arrow-right">
              Start something new
            </ButtonLink>
          </div>
        </section>
      ) : null}

      {/* ------------------ Learning activity + upcoming ------------------- */}
      <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <section className="rounded-card border border-line bg-surface px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-5">
            <div>
              <p className="label pb-2">Learning activity</p>
              <h2 className="font-display text-xl font-semibold text-ink">
                How consistently you show up
              </h2>
            </div>
            <RubberSegment
              size="sm"
              aria-label="Activity window"
              items={[
                { value: "day", label: "Daily" },
                { value: "week", label: "Weekly" },
                { value: "month", label: "Monthly" },
              ]}
              value={range}
              onChange={(value) => setRange(value as ActivityRange)}
              trackColor="var(--surface-muted)"
              thumbColor="var(--pine)"
              textColor="var(--ink-muted)"
              activeTextColor="var(--paper)"
            />
          </div>

          <dl className="mb-5 grid grid-cols-3 gap-4 border-b border-line pb-4">
            <div>
              <dd className="font-mono text-lg leading-none tabular-nums text-ink">
                {hoursLabel(activity.totalMinutes)}
              </dd>
              <dt className="label pt-2">Study time</dt>
            </div>
            <div>
              <dd className="font-mono text-lg leading-none tabular-nums text-ink">
                {activity.totalLessons}
              </dd>
              <dt className="label pt-2">Lessons done</dt>
            </div>
            <div>
              <dd className="flex items-center gap-1.5 font-mono text-lg leading-none tabular-nums text-ink">
                {streak}
                <Icon name="flame" size={15} className="text-pine" />
              </dd>
              <dt className="label pt-2">Day streak</dt>
            </div>
          </dl>

          <BarChart
            data={activity.bars}
            format={(value) => hoursLabel(value)}
            ariaLabel="Study minutes over the selected window"
          />
        </section>

        <section className="rounded-card border border-line bg-surface px-5 py-5 sm:px-6">
          <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
            <p className="label flex items-center gap-2">
              <Icon name="calendar" size={13} />
              Upcoming
            </p>
            <span className="font-mono text-[11px] tabular-nums text-ink-muted">
              {upcoming.length}
            </span>
          </div>

          {dashboard.isLoading ? (
            <div className="flex flex-col gap-3 pt-4">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-4 w-40" />
            </div>
          ) : upcoming.length > 0 ? (
            <ul className="flex flex-col">
              {upcoming.map((item) => (
                <li
                  key={item.id}
                  className="rule-link -mt-px flex items-start gap-3 py-3.5 first:border-t-0 first:pt-4"
                >
                  <span
                    aria-hidden
                    className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine"
                  >
                    <Icon name={UPCOMING_ICON[item.kind]} size={14} strokeWidth={2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{item.title}</span>
                    <span className="mt-0.5 block truncate text-[13px] text-ink-muted">
                      {item.context}
                    </span>
                    <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                      {item.meta}
                    </span>
                  </span>
                  <ButtonLink href={item.href} variant="secondary" size="sm" className="shrink-0">
                    {item.action}
                  </ButtonLink>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-5 text-sm leading-6 text-ink-muted">
              Nothing due right now. Quizzes, payments and reviews show up here the moment
              they need you.
            </p>
          )}
        </section>
      </div>

      {/* ------------------- Open courses + notifications ------------------ */}
      <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <section className="rounded-card border border-line bg-surface px-5 py-5 sm:px-6">
          <div className="flex items-end justify-between gap-4 pb-4">
            <div>
              <p className="label pb-2">In progress</p>
              <h2 className="font-display text-xl font-semibold text-ink">
                Courses you have open right now
              </h2>
            </div>
            <Link href="/my-learning" className="shrink-0 text-sm text-pine hover:text-pine-deep">
              All enrollments
            </Link>
          </div>

          {dashboard.isLoading ? (
            <div className="flex flex-col gap-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : inProgress.length > 0 ? (
            <ul className="flex flex-col gap-4">
              {inProgress.slice(0, 5).map((course) => {
                const href =
                  resume && resume.courseId === course.id
                    ? `/learn/${course.id}?lesson=${resume.lessonId}`
                    : `/learn/${course.id}`;
                return (
                  <li
                    key={course.id}
                    className="flex flex-col gap-3 rounded-lg border border-line bg-surface-muted/50 p-4 sm:flex-row sm:items-center sm:gap-4"
                  >
                    <Thumb url={course.thumbnailUrl} title={course.title} category={null} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <Link
                          href={`/courses/${course.id}`}
                          className="link-underline truncate text-sm font-medium text-ink"
                        >
                          {course.title}
                        </Link>
                        <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                          {course.completedLessons}/{course.totalLessons} · {course.percent}%
                        </span>
                      </div>
                      <div className="mt-2">
                        <ProgressBar value={course.percent} />
                      </div>
                    </div>
                    <ButtonLink
                      href={href}
                      variant="secondary"
                      size="sm"
                      iconStart="play"
                      className="shrink-0"
                    >
                      {course.percent > 0 ? "Resume" : "Start"}
                    </ButtonLink>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              icon="book"
              title="No courses open yet"
              description="Enroll in a course and it appears here with a resume point."
              action={
                <ButtonLink href="/courses" size="sm" iconEnd="arrow-right">
                  Browse the catalog
                </ButtonLink>
              }
            />
          )}
        </section>

        <NotificationsPanel />
      </div>

      {/* ------------------------ Finished + subjects ---------------------- */}
      <div className="grid gap-5 md:grid-cols-2">
        {finished.length > 0 ? (
          <section className="rounded-card border border-line bg-surface px-5 py-5 sm:px-6">
            <div className="flex items-end justify-between gap-4 pb-3">
              <div>
                <p className="label pb-2">Completed</p>
                <h2 className="font-display text-xl font-semibold text-ink">
                  Courses you have finished
                </h2>
              </div>
              <Link href="/certificates" className="shrink-0 text-sm text-pine hover:text-pine-deep">
                Certificates
              </Link>
            </div>
            <ul className="flex flex-col">
              {finished.slice(0, 5).map((course) => (
                <li
                  key={course.id}
                  className="rule-link -mt-px flex items-center gap-3 py-3 first:border-t-0 first:pt-2"
                >
                  <span
                    aria-hidden
                    className="flex size-7 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine"
                  >
                    <Icon name="check" size={14} strokeWidth={2.2} />
                  </span>
                  <Link
                    href={`/courses/${course.id}`}
                    className="link-underline min-w-0 flex-1 truncate text-sm font-medium text-ink"
                  >
                    {course.title}
                  </Link>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-pine">
                    100%
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <SubjectsPanel subjects={data?.subjectProgress ?? []} />
      </div>

      {/* ------------------------ Personal development --------------------- */}
      <section>
        <div className="pb-4">
          <p className="label pb-2">Personal development</p>
          <h2 className="font-display text-xl font-semibold text-ink">
            What you have earned, and what fits next
          </h2>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          <AchievementsPanel achievements={data?.recentAchievements ?? []} />
          <RecommendedPanel courses={data?.recommendedCourses ?? []} />
          <SavedPanel />
        </div>
        {certificates.data && certificates.data.length > 0 ? (
          <p className="pt-4 text-sm text-ink-muted">
            {certificates.data.length}{" "}
            {certificates.data.length === 1 ? "certificate" : "certificates"} earned ·{" "}
            <Link href="/certificates" className="text-pine hover:text-pine-deep">
              open the collection
            </Link>
          </p>
        ) : null}
      </section>
    </div>
  );
}

/* ------------------------------ metric strip ------------------------------ */

function Metric({
  label,
  accent = false,
  children,
}: {
  label: string;
  accent?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("border-t pt-3.5", accent ? "border-pine" : "border-ink")}>
      <dd className="font-mono text-[1.6rem] leading-none tabular-nums text-ink">{children}</dd>
      <dt className="label pt-2.5">{label}</dt>
    </div>
  );
}

"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth-provider";
import { useStudentDashboard } from "@/features/dashboards/queries";
import { useNotifications } from "@/features/notifications/queries";
import { useMyCertificates } from "@/features/certificates/queries";
import { useBookmarks } from "@/features/learn/lesson-tool-queries";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ProgressBar, Skeleton } from "@/components/ui/primitives";
import { timeAgo } from "@/lib/utils";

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

/**
 * The student's own page after signing in: a personal desk, not the
 * analytics dashboard and not the marketing landing page. It answers
 * three questions only: where did I leave off, what arrived for me,
 * and what have I earned. Notifications, certificates and bookmarks
 * surface here straight from their endpoints.
 */
export function StudentHome() {
  const { user } = useAuth();
  const router = useRouter();
  const dashboard = useStudentDashboard();
  const notifications = useNotifications(1, 4);
  const certificates = useMyCertificates();
  const bookmarks = useBookmarks();

  // The desk belongs to students; teachers and admins get their console.
  useEffect(() => {
    if (user && user.role !== "student") router.replace("/dashboard");
  }, [user, router]);

  // Time-of-day values read as an external store: the server snapshot is
  // empty, the real greeting lands right after hydration, and there is
  // never a setState-in-effect or a hydration mismatch.
  const greeting = useSyncExternalStore(subscribeClock, greetingNow, () => "");
  const today = useSyncExternalStore(subscribeClock, todayNow, () => "");

  const firstName = user?.name.split(" ")[0] ?? "there";
  const data = dashboard.data;

  const inProgress = data?.courses.filter((c) => c.percent > 0 && c.percent < 100) ?? [];
  const completed = data?.summary.completed ?? 0;
  const resume = data?.continueLearning ?? null;
  const resumeCourse = resume
    ? data?.courses.find((course) => course.id === resume.courseId) ?? null
    : null;

  const unread = notifications.data?.unreadCount ?? 0;
  const latestNotifications = notifications.data?.notifications.slice(0, 3) ?? [];
  const latestCertificates = (certificates.data ?? []).slice(0, 2);
  const latestBookmarks = (bookmarks.data ?? []).slice(0, 4);

  const focusLine =
    data === undefined
      ? ""
      : inProgress.length > 0 || completed > 0
        ? `${inProgress.length} ${inProgress.length === 1 ? "course" : "courses"} underway · ${completed} finished · ${data.summary.averageProgress}% average progress`
        : "Your desk is set up. Pick a course and the progress lands here.";

  if (user && user.role !== "student") return null;

  return (
    <div className="flex flex-col gap-7">
      {/* ------------------------- Personal greeting ------------------------ */}
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 rounded-card border border-line bg-surface px-6 py-7 sm:px-8">
        <div className="min-w-0">
          <p className="label pb-3">
            {today || "Your desk"}
          </p>
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.6rem)] leading-tight font-semibold text-ink">
            {greeting ? `${greeting}, ${firstName}.` : `Welcome, ${firstName}.`}
          </h1>
          {focusLine ? (
            <p className="mt-2.5 max-w-xl text-[15px] leading-6 text-ink-muted">{focusLine}</p>
          ) : null}
        </div>

        {resume ? (
          <ButtonLink
            href={`/learn/${resume.courseId}?lesson=${resume.lessonId}`}
            size="lg"
            iconStart="play"
          >
            Resume learning
          </ButtonLink>
        ) : (
          <ButtonLink href="/courses" size="lg" iconEnd="arrow-right">
            Browse courses
          </ButtonLink>
        )}
      </header>

      {/* --------------------------- Pending order -------------------------- */}
      {data?.pendingOrder ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-amber/40 bg-amber-soft px-5 py-4">
          <div className="flex items-start gap-3">
            <Icon name="clock" size={18} className="mt-0.5 text-amber" />
            <div>
              <p className="text-sm font-medium text-ink">
                Payment pending for “{data.pendingOrder.course.title}”
              </p>
              <p className="mt-0.5 text-[13px] text-ink-muted">
                Order #{data.pendingOrder.id} · awaiting confirmation
              </p>
            </div>
          </div>
          <ButtonLink href="/orders" variant="secondary" size="sm">
            View orders
          </ButtonLink>
        </div>
      ) : null}

      {/* ------------------------- Where you left off ----------------------- */}
      {dashboard.isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : resume ? (
        <section className="rounded-card border border-pine/30 bg-pine-soft px-6 py-6 sm:px-8">
          <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
            <div className="min-w-0">
              <p className="label pb-2.5 text-pine">Where you left off</p>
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
            </div>
            <ButtonLink
              href={`/learn/${resume.courseId}?lesson=${resume.lessonId}`}
              iconStart="play"
            >
              Continue
            </ButtonLink>
          </div>

          {resumeCourse ? (
            <div className="mt-5 flex items-center gap-3">
              <ProgressBar value={resumeCourse.percent} className="flex-1" />
              <span className="font-mono text-xs tabular-nums text-ink-muted">
                {resumeCourse.percent}%
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                {resumeCourse.completedLessons}/{resumeCourse.totalLessons} lessons
              </span>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* ---------------------- Three personal ledgers ---------------------- */}
      <div className="grid gap-5 md:grid-cols-3">
        {/* Notifications */}
        <section className="flex flex-col rounded-card border border-line bg-surface px-5 py-5">
          <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
            <p className="label flex items-center gap-2">
              <Icon name="bell" size={13} />
              Notifications
            </p>
            {unread > 0 ? (
              <span className="rounded-full bg-clay px-2 py-0.5 font-mono text-[10px] font-medium text-paper tabular-nums">
                {unread} new
              </span>
            ) : null}
          </div>

          {notifications.isLoading ? (
            <div className="flex flex-col gap-3 pt-4">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-32" />
            </div>
          ) : latestNotifications.length > 0 ? (
            <ul className="flex flex-col">
              {latestNotifications.map((item) => (
                <li key={item.id} className="rule-link -mt-px flex items-start gap-2.5 py-3 first:border-t-0 first:pt-3.5">
                  <span
                    aria-hidden
                    className={
                      item.isRead
                        ? "mt-1.5 size-1.5 shrink-0 rounded-full bg-line-strong"
                        : "mt-1.5 size-1.5 shrink-0 rounded-full bg-pine"
                    }
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-ink">{item.title}</span>
                    <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                      {timeAgo(item.createdAt)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-sm leading-6 text-ink-muted">
              Nothing new. Enrollments, orders and certificates announce themselves here.
            </p>
          )}

          <Link href="/notifications" className="mt-auto pt-3 text-sm text-pine hover:text-pine-deep">
            All notifications →
          </Link>
        </section>

        {/* Certificates */}
        <section className="flex flex-col rounded-card border border-line bg-surface px-5 py-5">
          <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
            <p className="label flex items-center gap-2">
              <Icon name="trophy" size={13} />
              Certificates
            </p>
            <span className="font-mono text-[11px] tabular-nums text-ink-muted">
              {certificates.data?.length ?? 0}
            </span>
          </div>

          {certificates.isLoading ? (
            <div className="flex flex-col gap-3 pt-4">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-4 w-36" />
            </div>
          ) : latestCertificates.length > 0 ? (
            <ul className="flex flex-col">
              {latestCertificates.map((certificate) => (
                <li key={certificate.id} className="rule-link -mt-px py-3 first:border-t-0 first:pt-3.5">
                  <Link
                    href={`/verify/${certificate.code}`}
                    className="link-underline block truncate text-sm font-medium text-ink"
                  >
                    {certificate.courseTitle}
                  </Link>
                  <span className="mt-0.5 block font-mono text-[11px] tracking-[0.06em] text-pine">
                    {certificate.code}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-sm leading-6 text-ink-muted">
              Finish every lesson in a course and the certificate issues here with a
              code anyone can verify.
            </p>
          )}

          <Link href="/certificates" className="mt-auto pt-3 text-sm text-pine hover:text-pine-deep">
            All certificates →
          </Link>
        </section>

        {/* Bookmarks */}
        <section className="flex flex-col rounded-card border border-line bg-surface px-5 py-5">
          <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
            <p className="label flex items-center gap-2">
              <Icon name="bookmark" size={13} />
              Saved lessons
            </p>
            <span className="font-mono text-[11px] tabular-nums text-ink-muted">
              {bookmarks.data?.length ?? 0}
            </span>
          </div>

          {bookmarks.isLoading ? (
            <div className="flex flex-col gap-3 pt-4">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-44" />
            </div>
          ) : latestBookmarks.length > 0 ? (
            <ul className="flex flex-col">
              {latestBookmarks.map((bookmark) => (
                <li key={bookmark.id} className="rule-link -mt-px py-3 first:border-t-0 first:pt-3.5">
                  <Link
                    href={`/learn/${bookmark.courseId}?lesson=${bookmark.lessonId}`}
                    className="link-underline block truncate text-sm font-medium text-ink"
                  >
                    {bookmark.lessonTitle}
                  </Link>
                  <span className="mt-0.5 block truncate text-[13px] text-ink-muted">
                    {bookmark.courseTitle}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-sm leading-6 text-ink-muted">
              Bookmark a lesson while you learn and it waits here for the next
              session.
            </p>
          )}
        </section>
      </div>

      {/* ---------------------------- Your courses -------------------------- */}
      {data && data.courses.length > 0 ? (
        <section className="rounded-card border border-line bg-surface">
          <div className="flex items-end justify-between gap-4 px-5 pt-5 pb-3 sm:px-6">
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

          <ul className="px-5 pb-5 sm:px-6">
            {(inProgress.length > 0 ? inProgress : data.courses)
              .slice(0, 4)
              .map((course) => {
                const href =
                  resume?.courseId === course.id
                    ? `/learn/${course.id}?lesson=${resume.lessonId}`
                    : `/learn/${course.id}`;
                return (
                  <li key={course.id} className="rule-link -mt-px py-3.5 first:border-t-0 first:pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
                      <Link
                        href={`/courses/${course.id}`}
                        className="link-underline min-w-0 flex-1 truncate text-sm font-medium text-ink"
                      >
                        {course.title}
                      </Link>
                      <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                        {course.completedLessons}/{course.totalLessons} · {course.percent}%
                      </span>
                      <ButtonLink href={href} variant="quiet" size="sm" iconStart="play">
                        {course.percent > 0 ? "Resume" : "Start"}
                      </ButtonLink>
                    </div>
                    <div className="mt-2.5">
                      <ProgressBar value={course.percent} />
                    </div>
                  </li>
                );
              })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

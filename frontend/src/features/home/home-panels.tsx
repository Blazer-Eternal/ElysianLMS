"use client";

import Link from "next/link";
import { useNotifications, useMarkAllNotificationsRead } from "@/features/notifications/queries";
import { useBookmarks } from "@/features/learn/lesson-tool-queries";
import { Icon, type IconName } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/primitives";
import { Thumb } from "@/components/ui/thumb";
import { cn, formatPrice, timeAgo } from "@/lib/utils";
import type { RecentAchievement, RecommendedCourse, SubjectProgress } from "@/types/dashboard";

/** Section shell used by every personal-development panel. */
export function Panel({
  icon,
  title,
  action,
  children,
}: {
  icon: IconName;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col rounded-card border border-line bg-surface px-5 py-5">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <p className="label flex items-center gap-2">
          <Icon name={icon} size={13} />
          {title}
        </p>
        {action}
      </div>
      {children}
    </section>
  );
}

/* ------------------------------ Notifications ----------------------------- */

/** The dedicated notification area: latest items plus a one-tap mark-read. */
export function NotificationsPanel() {
  const query = useNotifications(1, 5);
  const markAll = useMarkAllNotificationsRead();

  const items = query.data?.notifications.slice(0, 4) ?? [];
  const unread = query.data?.unreadCount ?? 0;

  return (
    <Panel
      icon="bell"
      title="Notifications"
      action={
        unread > 0 ? (
          <button
            type="button"
            disabled={markAll.isPending}
            onClick={() => markAll.mutate()}
            className="font-mono text-[10px] uppercase tracking-[0.1em] text-pine transition-colors hover:text-pine-deep disabled:opacity-60"
          >
            {markAll.isPending ? "Marking…" : `Mark ${unread} read`}
          </button>
        ) : null
      }
    >
      {query.isLoading ? (
        <div className="flex flex-col gap-3 pt-4">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-32" />
        </div>
      ) : items.length > 0 ? (
        <ul className="flex flex-col">
          {items.map((item) => (
            <li key={item.id} className="rule-link -mt-px py-3 first:border-t-0 first:pt-3.5">
              <Link
                href={item.link ?? "/notifications"}
                className="link-underline block truncate text-sm font-medium text-ink"
              >
                {item.title}
              </Link>
              <span className="mt-0.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                <span
                  aria-hidden
                  className={cn("size-1.5 rounded-full", item.isRead ? "bg-line-strong" : "bg-pine")}
                />
                {timeAgo(item.createdAt)}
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
    </Panel>
  );
}

/* -------------------------------- Achievements ---------------------------- */

const ACHIEVEMENT_ICON: Record<RecentAchievement["kind"], IconName> = {
  certificate: "trophy",
  course: "check",
  quiz: "target",
};

/** Milestones, certificates and passed quizzes in one chronological feed. */
export function AchievementsPanel({ achievements }: { achievements: RecentAchievement[] }) {
  return (
    <Panel
      icon="trophy"
      title="Achievements"
      action={
        <Link href="/certificates" className="text-[13px] text-pine hover:text-pine-deep">
          Certificates
        </Link>
      }
    >
      {achievements.length > 0 ? (
        <ul className="flex flex-col">
          {achievements.map((item) => (
            <li key={`${item.kind}-${item.title}-${item.date}`} className="rule-link -mt-px py-3 first:border-t-0 first:pt-3.5">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine"
                >
                  <Icon name={ACHIEVEMENT_ICON[item.kind]} size={14} strokeWidth={2} />
                </span>
                <span className="min-w-0 flex-1">
                  <Link href={item.href} className="link-underline block truncate text-sm font-medium text-ink">
                    {item.title}
                  </Link>
                  <span className="mt-0.5 block truncate text-[13px] text-ink-muted">{item.detail}</span>
                </span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                  {new Date(item.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-4 text-sm leading-6 text-ink-muted">
          Finish a lesson, pass a quiz or earn a certificate and it lands here.
        </p>
      )}
    </Panel>
  );
}

/* ------------------------------- Recommended ------------------------------ */

/** Courses picked from the categories the student already studies. */
export function RecommendedPanel({ courses }: { courses: RecommendedCourse[] }) {
  if (courses.length === 0) return null;

  return (
    <Panel
      icon="star"
      title="Recommended"
      action={
        <Link href="/courses" className="text-[13px] text-pine hover:text-pine-deep">
          Browse all
        </Link>
      }
    >
      <ul className="flex flex-col">
        {courses.slice(0, 4).map((course) => (
          <li key={course.id} className="rule-link -mt-px flex items-center gap-3 py-3 first:border-t-0 first:pt-3.5">
            <Thumb url={course.thumbnailUrl} title={course.title} category={course.category} size="sm" />
            <span className="min-w-0 flex-1">
              <Link href={`/courses/${course.id}`} className="link-underline block truncate text-sm font-medium text-ink">
                {course.title}
              </Link>
              <span className="mt-0.5 block truncate font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                {course.reason}
              </span>
            </span>
            <span className="shrink-0 text-[13px] tabular-nums text-ink-muted">
              {course.price === 0 ? "Free" : formatPrice(course.price)}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* --------------------------------- Saved --------------------------------- */

/** Bookmarked lessons, straight back into the player. */
export function SavedPanel() {
  const query = useBookmarks();
  const items = (query.data ?? []).slice(0, 4);

  return (
    <Panel
      icon="bookmark"
      title="Saved lessons"
      action={
        <span className="font-mono text-[11px] tabular-nums text-ink-muted">
          {query.data?.length ?? 0}
        </span>
      }
    >
      {query.isLoading ? (
        <div className="flex flex-col gap-3 pt-4">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-44" />
        </div>
      ) : items.length > 0 ? (
        <ul className="flex flex-col">
          {items.map((bookmark) => (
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
          Bookmark a lesson while you learn and it waits here for the next session.
        </p>
      )}
    </Panel>
  );
}

/* -------------------------------- Subjects -------------------------------- */

/** Average progress per subject category the student is enrolled in. */
export function SubjectsPanel({ subjects }: { subjects: SubjectProgress[] }) {
  if (subjects.length === 0) return null;

  return (
    <Panel icon="layers" title="Subject progress">
      <ul className="flex flex-col gap-4 pt-4">
        {subjects.map((subject) => (
          <li key={subject.category}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="truncate text-sm font-medium text-ink">{subject.category}</span>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-ink-muted">
                {subject.courses} {subject.courses === 1 ? "course" : "courses"} · {subject.percent}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <span
                className="block h-full rounded-full bg-pine transition-[width] duration-700 ease-out motion-reduce:transition-none"
                style={{ width: `${subject.percent}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

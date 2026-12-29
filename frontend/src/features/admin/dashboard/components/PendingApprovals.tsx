"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/primitives";
import { useCourseModeration } from "@/features/admin/mutations";
import { Button } from "@/components/ui/button";
import { formatPrice, timeAgo } from "@/lib/utils";
import type { AdminDashboard } from "@/types/dashboard";

/**
 * Everything on the console that is waiting on a human. The pending
 * operations are counts that link to their section; the review queue
 * is the actual decision, with both outcomes running through the real
 * status endpoint so an approval here publishes immediately.
 */

const SEVERITY_TONE: Record<string, string> = {
  info: "bg-surface-muted text-ink-muted",
  attention: "bg-amber-soft text-amber",
  critical: "bg-clay-soft text-clay",
};

export function PendingApprovals({ data }: { data: AdminDashboard }) {
  const moderation = useCourseModeration();

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-card border border-line bg-surface px-5 py-5 sm:px-6">
        <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
          <p className="label flex items-center gap-2">
            <Icon name="inbox" size={13} />
            Pending operations
          </p>
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            needs a decision
          </span>
        </div>
        <ul className="grid gap-3 pt-4 sm:grid-cols-2">
          {data.pendingOperations.map((operation) => (
            <li key={operation.key}>
              <Link
                href={operation.href}
                className="flex items-center justify-between gap-3 rounded-(--radius-control) border border-line px-4 py-3 transition-colors hover:border-line-strong hover:bg-surface-muted/60"
              >
                <span className="min-w-0 truncate text-sm text-ink">
                  {operation.label}
                </span>
                <span
                  className={[
                    "shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums",
                    operation.count === 0
                      ? "bg-pine-soft text-pine"
                      : (SEVERITY_TONE[operation.severity] ??
                        "bg-surface-muted text-ink-muted"),
                  ].join(" ")}
                >
                  {operation.count === 0 ? "clear" : operation.count}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-card border border-line bg-surface px-5 py-5 sm:px-6">
        <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
          <p className="label flex items-center gap-2">
            <Icon name="checklist" size={13} />
            Course review queue
          </p>
          <Link href="/admin/courses" className="text-sm text-pine hover:text-pine-deep">
            Full catalog
          </Link>
        </div>

        {data.reviewQueue.length === 0 ? (
          <div className="pt-4">
            <EmptyState
              icon="check"
              title="Queue is clear"
              description="Nothing is waiting for review right now."
              className="border-solid"
            />
          </div>
        ) : (
          <ul className="flex flex-col">
            {data.reviewQueue.map((course) => (
              <li
                key={course.id}
                className="flex flex-wrap items-center gap-4 border-t border-line py-4 first:border-t-0 first:pt-4"
              >
                <div className="min-w-0 flex-1 basis-64">
                  <Link
                    href={`/courses/${course.id}`}
                    className="link-underline font-display text-[17px] font-semibold text-ink"
                  >
                    {course.title}
                  </Link>
                  <p className="mt-0.5 text-[13px] text-ink-muted">
                    {course.teacherName} · {course.sections} sections ·{" "}
                    {course.lessons} lessons · {formatPrice(course.price)} ·
                    updated {timeAgo(course.updatedAt)}
                  </p>
                  {!course.publishReady ? (
                    <p className="mt-1 flex items-center gap-1 text-[13px] text-amber">
                      <Icon name="alert" size={13} />
                      Missing content: needs at least one section with a lesson
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    size="sm"
                    iconStart="check"
                    loading={
                      moderation.setStatus.isPending &&
                      moderation.setStatus.variables?.id === course.id &&
                      moderation.setStatus.variables.status === "published"
                    }
                    onClick={() =>
                      moderation.setStatus.mutate({
                        id: course.id,
                        status: "published",
                      })
                    }
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={
                      moderation.setStatus.isPending &&
                      moderation.setStatus.variables?.id === course.id &&
                      moderation.setStatus.variables.status === "rejected"
                    }
                    onClick={() =>
                      moderation.setStatus.mutate({
                        id: course.id,
                        status: "rejected",
                      })
                    }
                  >
                    Reject
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

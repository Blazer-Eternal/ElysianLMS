"use client";

import { useState } from "react";
import Link from "next/link";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "@/features/notifications/queries";
import { PageHeader } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/ui/icon";
import { EmptyState, ErrorState, Skeleton, Spinner } from "@/components/ui/primitives";
import { timeAgo } from "@/lib/utils";
import type { NotificationType } from "@/types/learning";

const TYPE_ICONS: Record<NotificationType, IconName> = {
  enrollment: "cap",
  order: "bag",
  course: "book",
  review: "star",
  certificate: "trophy",
  announcement: "bell",
};

const PAGE_SIZE = 12;

export default function NotificationsPage() {
  const [page, setPage] = useState(1);
  const query = useNotifications(page, PAGE_SIZE);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const pagination = query.data?.pagination;
  const notifications = query.data?.notifications ?? [];
  const unread = query.data?.unreadCount ?? 0;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Account"
        title="Notifications"
        description="Course updates, payment confirmations, review activity and certificates — newest first."
        actions={
          unread > 0 ? (
            <Button
              variant="secondary"
              iconStart="check"
              loading={markAllRead.isPending}
              onClick={() => markAllRead.mutate()}
            >
              Mark all read ({unread})
            </Button>
          ) : undefined
        }
      />

      {query.isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="rounded-card border border-line bg-surface p-5">
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="mt-3 h-3.5 w-3/5" />
            </div>
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState
          title="Notifications unavailable"
          description="The server did not answer. Try again in a moment."
          action={
            <Button variant="secondary" size="sm" iconStart="refresh" onClick={() => query.refetch()}>
              Try again
            </Button>
          }
        />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon="bell"
          title="No notifications yet"
          description="When an order is confirmed, a course you teach is published, or you earn a certificate, it shows up here."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {notifications.map((item) => (
            <li key={item.id}>
              <Link
                href={item.link ?? "/notifications"}
                onClick={() => {
                  if (!item.isRead) markRead.mutate(item.id);
                }}
                className={
                  "flex gap-4 rounded-card border px-5 py-4 transition-colors hover:border-line-strong " +
                  (item.isRead ? "border-line bg-surface" : "border-pine/30 bg-pine-soft/40")
                }
              >
                <span
                  aria-hidden
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-ink-muted"
                >
                  <Icon name={TYPE_ICONS[item.type] ?? "bell"} size={17} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="text-sm font-semibold text-ink">{item.title}</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                      {timeAgo(item.createdAt)}
                    </span>
                  </span>
                  {item.body ? (
                    <span className="mt-1 block text-sm leading-6 text-ink-muted">
                      {item.body}
                    </span>
                  ) : null}
                </span>

                {item.isRead ? null : (
                  <span
                    aria-label="Unread"
                    className="mt-1.5 size-2 shrink-0 rounded-full bg-pine"
                  />
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pagination && pagination.totalPages > 1 ? (
        <nav
          aria-label="Notification pages"
          className="flex items-center justify-between gap-4 border-t border-line pt-6"
        >
          <Button
            variant="secondary"
            iconStart="chevron-left"
            disabled={pagination.page <= 1 || query.isFetching}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
          >
            Newer
          </Button>

          <span className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
            {query.isFetching ? <Spinner size={14} /> : null}
            page {pagination.page} of {pagination.totalPages}
          </span>

          <Button
            variant="secondary"
            iconEnd="chevron-right"
            disabled={pagination.page >= pagination.totalPages || query.isFetching}
            onClick={() => setPage((value) => value + 1)}
          >
            Older
          </Button>
        </nav>
      ) : null}
    </div>
  );
}

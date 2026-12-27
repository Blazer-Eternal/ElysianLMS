"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "@/features/notifications/queries";
import { Icon, type IconName } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/primitives";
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

/**
 * Bell with unread badge and a dropdown of recent notifications.
 * Outside click and Escape dismiss it; opening never steals focus from
 * the page (it is a disclosure, not a dialog).
 */
export function NotificationBell({
  variant = "icon",
  align = "end",
}: {
  variant?: "icon" | "row";
  /** Horizontal anchor for the dropdown (icon variant only). */
  align?: "start" | "end";
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const query = useNotifications(1, 8);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const unread = query.data?.unreadCount ?? 0;
  const notifications = query.data?.notifications ?? [];

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const openItem = (id: number) => {
    if (!notifications.find((item) => item.id === id)?.isRead) {
      markRead.mutate(id);
    }
    setOpen(false);
  };

  const badge =
    unread > 0 ? (
      <span
        aria-hidden
        className={
          variant === "row"
            ? "flex min-w-5 items-center justify-center rounded-full bg-clay px-1.5 font-mono text-[10px] leading-5 text-paper"
            : "absolute -right-1 -top-1 flex min-w-4 items-center justify-center rounded-full bg-clay px-1 font-mono text-[10px] leading-4 text-paper"
        }
      >
        {unread > 99 ? "99+" : unread}
      </span>
    ) : null;

  const button =
    variant === "row" ? (
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        className="relative flex w-full items-center gap-3 rounded-(--radius-control) px-3 py-2 text-sm text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
      >
        <Icon name="bell" size={17} />
        Notifications
        <span className="ml-auto">{badge}</span>
      </button>
    ) : (
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        className="relative flex size-9 items-center justify-center rounded-(--radius-control) border border-line bg-surface text-ink transition-colors hover:border-line-strong"
      >
        <Icon name="bell" size={17} />
        {badge}
      </button>
    );

  return (
    <div ref={wrapRef} className="relative">
      {button}

      {open ? (
        <div
          className={
            "absolute z-40 overflow-hidden rounded-card border border-line bg-surface shadow-[0_8px_24px_rgba(27,27,23,0.12)] " +
            (variant === "row"
              ? "left-0 top-11 w-[21rem] max-w-[85vw]"
              : `${align === "start" ? "left-0" : "right-0"} top-11 w-80 max-w-[85vw]`)
          }
        >
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <p className="label">Notifications</p>
            {unread > 0 ? (
              <button
                type="button"
                onClick={() => markAllRead.mutate()}
                disabled={markAllRead.isPending}
                className="font-mono text-[11px] uppercase tracking-[0.1em] text-pine hover:text-pine-deep disabled:opacity-55"
              >
                Mark all read
              </button>
            ) : null}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {query.isLoading ? (
              <div className="flex justify-center py-8">
                <Spinner />
              </div>
            ) : query.isError ? (
              <p className="px-4 py-6 text-sm text-ink-muted">
                Notifications could not be loaded right now.
              </p>
            ) : notifications.length === 0 ? (
              <p className="px-4 py-6 text-sm leading-6 text-ink-muted">
                Nothing yet. Course updates, payment confirmations and
                certificates appear here.
              </p>
            ) : (
              <ul>
                {notifications.map((item) => (
                  <li key={item.id} className="border-b border-line last:border-b-0">
                    <Link
                      href={item.link ?? "/notifications"}
                      onClick={() => openItem(item.id)}
                      className={
                        "flex gap-3 px-4 py-3 transition-colors hover:bg-surface-muted " +
                        (item.isRead ? "" : "bg-pine-soft/50")
                      }
                    >
                      <span
                        aria-hidden
                        className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-muted text-ink-muted"
                      >
                        <Icon name={TYPE_ICONS[item.type] ?? "bell"} size={14} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start gap-2">
                          <span className="flex-1 text-sm leading-5 font-medium text-ink">
                            {item.title}
                          </span>
                          {item.isRead ? null : (
                            <span
                              aria-label="Unread"
                              className="mt-1.5 size-1.5 shrink-0 rounded-full bg-pine"
                            />
                          )}
                        </span>
                        {item.body ? (
                          <span className="mt-0.5 block line-clamp-2 text-[13px] leading-5 text-ink-muted">
                            {item.body}
                          </span>
                        ) : null}
                        <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                          {timeAgo(item.createdAt)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-line px-4 py-2.5 text-center">
            <Link
              href="/notifications"
              onClick={() => setOpen(false)}
              className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted hover:text-ink"
            >
              View all notifications →
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

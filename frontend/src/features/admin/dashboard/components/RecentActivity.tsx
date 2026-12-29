"use client";

import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";
import { Badge } from "@/components/ui/primitives";
import { ORDER_STATUS_TONE } from "@/constants/status";
import { cn, formatPrice, timeAgo } from "@/lib/utils";
import type { OrderStatus } from "@/types/course";
import type { ActivityFeedItem, AdminDashboard } from "@/types/dashboard";

/**
 * Three streams of "what just happened": the platform's own activity
 * feed (left, the narrative), the newest orders (money arriving) and
 * the newest accounts (people arriving). Each row links to the
 * section that manages its kind, so the feed is also a navigation
 * surface.
 */

const FEED_ICON: Record<ActivityFeedItem["kind"], IconName> = {
  signup: "user",
  order: "bag",
  course: "book",
  review: "star",
  refund: "refresh",
  enrollment: "cap",
};

export function RecentActivity({ data }: { data: AdminDashboard }) {
  return (
    <section className="rounded-card border border-line bg-surface px-5 py-5 sm:px-6">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <p className="label flex items-center gap-2">
          <Icon name="bell" size={13} />
          Recent activity
        </p>
        <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
          newest first
        </span>
      </div>

      <div className="grid gap-x-8 xl:grid-cols-[1.5fr_1fr_1fr]">
        {/* Activity feed */}
        <div>
          {data.activityFeed.length === 0 ? (
            <p className="py-5 text-sm text-ink-muted">Nothing has happened yet.</p>
          ) : (
            <ul>
              {data.activityFeed.map((item, index) => (
                <li
                  key={item.id}
                  className={cn(
                    "flex items-start gap-3 border-b border-line py-3 xl:border-b-0 xl:border-t",
                    index === 0 && "xl:border-t-0 xl:pt-4"
                  )}
                >
                  <span
                    aria-hidden
                    className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine"
                  >
                    <Icon name={FEED_ICON[item.kind]} size={14} strokeWidth={2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <Link
                      href={item.href}
                      className="link-underline block truncate text-sm font-medium text-ink"
                    >
                      {item.title}
                    </Link>
                    <span className="block truncate text-[13px] text-ink-muted">
                      {item.detail}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                    {timeAgo(item.at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Latest orders */}
        <div className="border-t border-line pt-4 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-6">
          <div className="flex items-baseline justify-between gap-2 pb-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
              Latest orders
            </p>
            <Link href="/admin/orders" className="text-sm text-pine hover:text-pine-deep">
              Manage
            </Link>
          </div>
          {data.latestOrders.length === 0 ? (
            <p className="py-4 text-sm text-ink-muted">No orders yet.</p>
          ) : (
            <ul>
              {data.latestOrders.slice(0, 6).map((order) => (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line py-2.5 last:border-b-0"
                >
                  <span className="font-mono text-sm text-ink-muted">#{order.id}</span>
                  <span className="min-w-0 flex-1 basis-32 truncate text-sm text-ink">
                    {order.userName}
                    <span className="text-ink-muted"> · {order.courseTitle}</span>
                  </span>
                  <span className="font-mono text-sm tabular-nums text-ink">
                    {formatPrice(order.amount)}
                  </span>
                  <Badge
                    tone={ORDER_STATUS_TONE[order.status as OrderStatus] ?? "neutral"}
                  >
                    {order.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Latest users */}
        <div className="border-t border-line pt-4 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-6">
          <div className="flex items-baseline justify-between gap-2 pb-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
              Latest users
            </p>
            <Link href="/admin/users" className="text-sm text-pine hover:text-pine-deep">
              All users
            </Link>
          </div>
          {data.latestUsers.length === 0 ? (
            <p className="py-4 text-sm text-ink-muted">No users yet.</p>
          ) : (
            <ul>
              {data.latestUsers.slice(0, 6).map((account) => (
                <li
                  key={account.id}
                  className="flex items-center gap-3 border-b border-line py-2.5 last:border-b-0"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">
                      {account.name}
                    </span>
                    <span className="block truncate text-[13px] text-ink-muted">
                      {account.email}
                    </span>
                  </span>
                  <Badge tone={account.role === "admin" ? "info" : "neutral"}>
                    {account.role}
                  </Badge>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                    {timeAgo(account.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

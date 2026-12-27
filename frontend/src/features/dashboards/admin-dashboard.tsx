"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAdminDashboard } from "@/features/dashboards/queries";
import {
  DashboardError,
  DashboardSkeleton,
} from "@/features/dashboards/dashboard-bits";
import { useToast } from "@/components/providers/toast-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Icon, type IconName } from "@/components/ui/icon";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { TrendLine } from "@/features/dashboards/charts";
import CountUp from "@/components/bits/count-up";
import RubberSegment from "@/components/bits/rubber-segment";
import { apiClient, toApiError } from "@/lib/api-client";
import { cn, formatPrice, timeAgo } from "@/lib/utils";
import { ORDER_STATUS_TONE } from "@/constants/status";
import type { ApiEnvelope } from "@/types/api";
import type { OrderStatus } from "@/types/course";
import type {
  ActivityFeedItem,
  AdminDashboard,
  AdminOrderStatusBucket,
  AdminRange,
  PendingOperation,
  SystemHealthItem,
} from "@/types/dashboard";

const RANGE_ITEMS: Array<{ value: AdminRange; label: string }> = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
  { value: "12m", label: "12 months" },
];

const SEVERITY_TONE: Record<PendingOperation["severity"], string> = {
  info: "bg-surface-muted text-ink-muted",
  attention: "bg-amber-soft text-amber",
  critical: "bg-clay-soft text-clay",
};

const HEALTH_TONE: Record<SystemHealthItem["status"], string> = {
  operational: "bg-pine",
  attention: "bg-amber",
  critical: "bg-clay",
};

const FEED_ICON: Record<ActivityFeedItem["kind"], IconName> = {
  signup: "user",
  order: "bag",
  course: "book",
  review: "star",
  refund: "refresh",
  enrollment: "cap",
};

export function AdminDashboard() {
  const [range, setRange] = useState<AdminRange>("30d");
  const query = useAdminDashboard(range);
  const { push } = useToast();
  const queryClient = useQueryClient();

  const reviewMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: "published" | "rejected" }) => {
      const response = await apiClient.patch<ApiEnvelope<unknown>>(`/course/${id}/status`, {
        status,
      });
      return response.data.message;
    },
    onSuccess: (message) => {
      push(message || "Course updated", "success");
      queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "teacher"] });
    },
    onError: (error) => push(toApiError(error).message, "error"),
  });

  if (query.isLoading) return <DashboardSkeleton />;
  if (query.isError || !query.data) {
    return <DashboardError error={query.error} onRetry={() => query.refetch()} />;
  }

  const data = query.data;
  const statusCounts = Object.entries(data.totals.coursesByStatus);

  return (
    <div className="flex flex-col gap-8">
      {/* Console header */}
      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="min-w-0">
          <p className="label pb-2.5">Admin console</p>
          <h1 className="font-display text-3xl font-semibold text-ink sm:text-[2.35rem]">
            Platform overview
          </h1>
          <p className="mt-2 max-w-xl text-[15px] leading-6 text-ink-muted">
            Users, revenue, the review queue, and anything that needs a human
            decision.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <ButtonLink href="/admin/orders" variant="secondary" iconEnd="arrow-right">
            Orders
          </ButtonLink>
          <ButtonLink href="/admin/users" variant="secondary" iconEnd="arrow-right">
            Users
          </ButtonLink>
        </div>
      </header>

      {/* Control-room band: the platform's vital signs on one dark panel */}
      <section className="rounded-card bg-pine px-6 py-6 sm:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pb-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-paper/70">
            Vital signs
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-paper/70">
            +{data.growth.signups7d} signups · +{data.growth.enrollments7d} enrollments · last 7 days
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-3 lg:grid-cols-6">
          {[
            {
              label: "Users",
              value: <CountUp to={data.totals.users} duration={1} />,
              note: `${data.totals.students} students · ${data.totals.teachers} teachers`,
            },
            {
              label: "Courses",
              value: <CountUp to={data.totals.courses} duration={1} />,
              note: `${data.totals.coursesByStatus.published ?? 0} published · ${data.totals.coursesByStatus.pending ?? 0} in review`,
            },
            {
              label: "Enrollments",
              value: <CountUp to={data.totals.enrollments} duration={1} />,
              note: "all time",
            },
            {
              label: "Reviews",
              value: <CountUp to={data.totals.reviews} duration={1} />,
              note: "verified only",
            },
            {
              label: "Net revenue",
              value: formatPrice(data.revenue.net),
              note: `${data.ordersByStatus.paid?.count ?? 0} paid orders`,
            },
            {
              label: "Banned",
              value: <CountUp to={data.totals.bannedUsers} duration={0.8} />,
              note: data.totals.bannedUsers > 0 ? "suspended accounts" : "clean slate",
            },
          ].map((item) => (
            <div key={item.label} className="border-t border-paper/30 pt-3.5">
              <dd className="font-mono text-[1.6rem] leading-none tabular-nums text-paper">
                {item.value}
              </dd>
              <dt className="pt-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-paper/70">
                {item.label}
              </dt>
              <p className="mt-1.5 text-[13px] leading-5 text-paper/60">{item.note}</p>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------------------- Pending operations + health ------------------ */}
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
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
                  <span className="min-w-0 truncate text-sm text-ink">{operation.label}</span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums",
                      operation.count === 0
                        ? "bg-pine-soft text-pine"
                        : SEVERITY_TONE[operation.severity]
                    )}
                  >
                    {operation.count === 0 ? "clear" : operation.count}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="system-health"
          className="scroll-mt-24 rounded-card border border-line bg-surface px-5 py-5 sm:px-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
            <p className="label flex items-center gap-2">
              <Icon name="target" size={13} />
              System health
            </p>
            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
              live checks
            </span>
          </div>
          <ul className="flex flex-col">
            {data.systemHealth.map((item) => (
              <li
                key={item.key}
                className="flex items-start gap-3 border-t border-line py-3 first:border-t-0 first:pt-4"
              >
                <span
                  aria-hidden
                  className={cn("mt-1.5 size-2 shrink-0 rounded-full", HEALTH_TONE[item.status])}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">{item.label}</span>
                  <span className="block text-[13px] leading-5 text-ink-muted">{item.detail}</span>
                </span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                  {item.status}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* --------------------------- Platform activity ----------------------- */}
      <section className="rounded-card border border-line bg-surface px-5 py-5 sm:px-6">
        <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
          <p className="label flex items-center gap-2">
            <Icon name="bell" size={13} />
            Platform activity
          </p>
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            newest first
          </span>
        </div>
        {data.activityFeed.length === 0 ? (
          <p className="py-5 text-sm text-ink-muted">Nothing has happened yet.</p>
        ) : (
          <ul className="grid gap-x-8 md:grid-cols-2">
            {data.activityFeed.map((item, index) => (
              <li
                key={item.id}
                className={cn(
                  "flex items-start gap-3 border-t border-line py-3",
                  index === 0 && "border-t-0 pt-4",
                  index === 1 && "md:border-t-0 md:pt-4"
                )}
              >
                <span
                  aria-hidden
                  className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine"
                >
                  <Icon name={FEED_ICON[item.kind]} size={14} strokeWidth={2} />
                </span>
                <span className="min-w-0 flex-1">
                  <Link href={item.href} className="link-underline block truncate text-sm font-medium text-ink">
                    {item.title}
                  </Link>
                  <span className="block truncate text-[13px] text-ink-muted">{item.detail}</span>
                </span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                  {timeAgo(item.at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* --------------------------- Platform analytics ---------------------- */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label pb-2">Platform analytics</p>
            <h2 className="font-display text-2xl font-semibold text-ink">Growth over time</h2>
          </div>
          <RubberSegment
            size="sm"
            aria-label="Analytics date range"
            items={RANGE_ITEMS}
            value={range}
            onChange={(value) => setRange(value as AdminRange)}
            trackColor="var(--surface-muted)"
            thumbColor="var(--pine)"
            textColor="var(--ink-muted)"
            activeTextColor="var(--paper)"
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <TrendCard
            title="Signups"
            subtitle={`New accounts · ${rangeLabel(range)}`}
            points={data.analytics.signups.map((point) => ({
              label: shortDate(point.date),
              value: point.value,
            }))}
            ariaLabel="User registrations over the selected range"
          />
          <TrendCard
            title="Enrollments"
            subtitle={`Course joins · ${rangeLabel(range)}`}
            points={data.analytics.enrollments.map((point) => ({
              label: shortDate(point.date),
              value: point.value,
            }))}
            ariaLabel="Enrollments over the selected range"
          />
          <TrendCard
            title="Net revenue"
            subtitle={`Captured minus refunds · ${rangeLabel(range)}`}
            points={data.analytics.revenue.map((point) => ({
              label: shortDate(point.date),
              value: point.net,
              hint: formatPrice(point.net),
            }))}
            format={(value) => formatPrice(value)}
            ariaLabel="Net revenue over the selected range"
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <CardHeader title="Top courses" subtitle="All-time enrollment leaders" />
            <div className="px-5 sm:px-6">
              {data.analytics.topCourses.length === 0 ? (
                <p className="py-5 text-sm text-ink-muted">No enrollments yet.</p>
              ) : (
                <ul className="flex flex-col">
                  {data.analytics.topCourses.map((course, index) => (
                    <li
                      key={course.id}
                      className="flex items-center gap-3 border-t border-line py-3 first:border-t-0 first:pt-4"
                    >
                      <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <Link
                        href={`/courses/${course.id}`}
                        className="link-underline min-w-0 flex-1 truncate text-sm font-medium text-ink"
                      >
                        {course.title}
                      </Link>
                      <span className="shrink-0 font-mono text-[13px] tabular-nums text-ink-muted">
                        {course.enrollments}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[13px] tabular-nums text-amber">
                        <Icon name="star" size={12} />
                        {course.rating.toFixed(1)}
                      </span>
                      <span className="shrink-0 font-mono text-[13px] tabular-nums text-pine">
                        {formatPrice(course.revenue)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="Top instructors" subtitle="By enrollment across their courses" />
            <div className="px-5 sm:px-6">
              {data.analytics.topInstructors.length === 0 ? (
                <p className="py-5 text-sm text-ink-muted">No instructors yet.</p>
              ) : (
                <ul className="flex flex-col">
                  {data.analytics.topInstructors.map((instructor, index) => (
                    <li
                      key={`${instructor.name}-${index}`}
                      className="flex items-center gap-3 border-t border-line py-3 first:border-t-0 first:pt-4"
                    >
                      <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                        {instructor.name}
                      </span>
                      <span className="shrink-0 font-mono text-[13px] tabular-nums text-ink-muted">
                        {instructor.courses} {instructor.courses === 1 ? "course" : "courses"}
                      </span>
                      <span className="shrink-0 font-mono text-[13px] tabular-nums text-ink">
                        {instructor.enrollments}
                      </span>
                      <span className="shrink-0 font-mono text-[13px] tabular-nums text-pine">
                        {formatPrice(instructor.revenue)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.65fr_1fr]">
        <div className="flex flex-col gap-6">
          {/* Review queue */}
          <Card id="review-queue" className="scroll-mt-24">
            <CardHeader
              title="Course review queue"
              subtitle="Courses submitted for publication"
              action={
                <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                  {data.reviewQueue.length} waiting
                </span>
              }
            />
            <div className="px-5 sm:px-6">
              {data.reviewQueue.length === 0 ? (
                <EmptyState
                  icon="check"
                  title="Queue is clear"
                  description="Nothing is waiting for review right now."
                  className="my-4 border-solid"
                />
              ) : (
                <ul className="flex flex-col">
                  {data.reviewQueue.map((course) => (
                    <li
                      key={course.id}
                      className="flex flex-wrap items-center gap-4 border-t border-line py-4 first:border-t-0 first:pt-5"
                    >
                      <div className="min-w-0 flex-1 basis-64">
                        <Link
                          href={`/courses/${course.id}`}
                          className="link-underline font-display text-[17px] font-semibold text-ink"
                        >
                          {course.title}
                        </Link>
                        <p className="mt-0.5 text-[13px] text-ink-muted">
                          {course.teacherName} · {course.sections} sections · {course.lessons}{" "}
                          lessons · {formatPrice(course.price)} · updated {timeAgo(course.updatedAt)}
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
                            reviewMutation.isPending &&
                            reviewMutation.variables?.id === course.id &&
                            reviewMutation.variables.status === "published"
                          }
                          onClick={() => reviewMutation.mutate({ id: course.id, status: "published" })}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          loading={
                            reviewMutation.isPending &&
                            reviewMutation.variables?.id === course.id &&
                            reviewMutation.variables.status === "rejected"
                          }
                          onClick={() => reviewMutation.mutate({ id: course.id, status: "rejected" })}
                        >
                          Reject
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>

          {/* Latest orders */}
          <Card>
            <CardHeader
              title="Latest orders"
              subtitle="Newest first"
              action={
                <Link href="/admin/orders" className="text-sm text-pine hover:text-pine-deep">
                  Manage orders
                </Link>
              }
            />
            <div className="px-5 sm:px-6">
              {data.latestOrders.length === 0 ? (
                <p className="py-6 text-sm text-ink-muted">No orders yet.</p>
              ) : (
                <ul className="flex flex-col">
                  {data.latestOrders.slice(0, 6).map((order) => (
                    <li
                      key={order.id}
                      className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line py-3 first:border-t-0 first:pt-4"
                    >
                      <span className="font-mono text-sm text-ink-muted">#{order.id}</span>
                      <span className="min-w-0 flex-1 basis-40 truncate text-sm text-ink">
                        {order.userName}
                        <span className="text-ink-muted"> · {order.courseTitle}</span>
                      </span>
                      <span className="font-mono text-sm tabular-nums text-ink">
                        {formatPrice(order.amount)}
                      </span>
                      <Badge tone={ORDER_STATUS_TONE[order.status as OrderStatus] ?? "neutral"}>{order.status}</Badge>
                      <span className="w-20 text-right font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                        {timeAgo(order.createdAt)}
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
          {/* Revenue by order status */}
          <RevenueBars
            ordersByStatus={data.ordersByStatus}
            revenue={data.revenue}
          />

          {/* Courses by status */}
          <Card>
            <CardHeader title="Courses by status" />
            <div className="px-5 sm:px-6">
              <ul className="flex flex-col">
                {statusCounts.map(([status, count]) => (
                  <li
                    key={status}
                    className="flex items-center justify-between gap-3 border-t border-line py-3 first:border-t-0 first:pt-4"
                  >
                    <Badge tone={ORDER_STATUS_TONE[status as OrderStatus] ?? "neutral"}>{status}</Badge>
                    <span className="font-mono text-sm tabular-nums text-ink">{count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          {/* Latest users */}
          <Card>
            <CardHeader
              title="Latest users"
              action={
                <Link href="/admin/users" className="text-sm text-pine hover:text-pine-deep">
                  All users
                </Link>
              }
            />
            <div className="px-5 sm:px-6">
              {data.latestUsers.length === 0 ? (
                <p className="py-6 text-sm text-ink-muted">No users yet.</p>
              ) : (
                <ul className="flex flex-col">
                  {data.latestUsers.slice(0, 6).map((account) => (
                    <li
                      key={account.id}
                      className="flex items-center gap-3 border-t border-line py-3 first:border-t-0 first:pt-4"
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
                      <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                        {timeAgo(account.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* --------------------------- revenue by status --------------------------- */

const REVENUE_ROWS: Array<{ key: string; label: string; tone: string }> = [
  { key: "paid", label: "Paid", tone: "var(--pine)" },
  { key: "pending", label: "Pending", tone: "var(--amber)" },
  { key: "refunded", label: "Refunded", tone: "var(--clay)" },
  { key: "failed", label: "Failed", tone: "var(--line-strong)" },
];

/**
 * Earnings chart for the admin console: horizontal bars per order
 * status, amounts straight from the reconciliation queue. Renders
 * nothing when no orders exist.
 */
function RevenueBars({
  ordersByStatus,
  revenue,
}: {
  ordersByStatus: Record<string, AdminOrderStatusBucket>;
  revenue: AdminDashboard["revenue"];
}) {
  const rows = REVENUE_ROWS.map((row) => ({
    ...row,
    bucket: ordersByStatus[row.key],
  })).filter((row) => row.bucket && row.bucket.count > 0);

  if (rows.length === 0) return null;

  const max = Math.max(...rows.map((row) => row.bucket.amount), 1);

  return (
    <Card>
      <CardHeader
        title="Revenue by order status"
        subtitle="Confirmed and queued payments"
        action={
          <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
            net {formatPrice(revenue.net)}
          </span>
        }
      />
      <div className="flex flex-col gap-4 px-5 py-5 sm:px-6">
        {rows.map((row) => (
          <div key={row.key}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                {row.label} · {row.bucket.count}
              </span>
              <span className="font-mono text-sm tabular-nums text-ink">
                {formatPrice(row.bucket.amount)}
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max((row.bucket.amount / max) * 100, 2)}%`,
                  background: row.tone,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------------------------- trend analytics --------------------------- */

/** Short "Dec 3" label for a bucket date (YYYY-MM-DD or YYYY-MM-01). */
function shortDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/** Human window name for the range toggle subtitle. */
function rangeLabel(range: AdminRange): string {
  return RANGE_ITEMS.find((item) => item.value === range)?.label ?? "30 days";
}

/** One analytics tile: a metric title plus its trend line over the range. */
function TrendCard({
  title,
  subtitle,
  points,
  format,
  ariaLabel,
}: {
  title: string;
  subtitle: string;
  points: Array<{ label: string; value: number; hint?: string }>;
  format?: (value: number) => string;
  ariaLabel: string;
}) {
  const total = points.reduce((sum, point) => sum + point.value, 0);

  return (
    <section className="rounded-card border border-line bg-surface px-5 py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pb-4">
        <div>
          <p className="label pb-1.5">{title}</p>
          <p className="text-[13px] text-ink-muted">{subtitle}</p>
        </div>
        <p className="font-mono text-lg tabular-nums text-ink">
          {format ? format(total) : total}
        </p>
      </div>
      <TrendLine
        data={points}
        format={format}
        height={132}
        ariaLabel={ariaLabel}
      />
    </section>
  );
}


"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  CurlyLine,
  LiveLine,
  type LinePoint,
} from "@/components/charts";
import { rangeLabel, shortDate } from "@/features/admin/dashboard/types";
import type { AdminDashboard, AdminRange } from "@/types/dashboard";

/**
 * The growth story for the window. Enrollments run as a curved line
 * (pace between points matters when you are judging momentum) and
 * signups run as a live window, because registrations are the series
 * that is genuinely still moving while you watch the console.
 */
export function EnrollmentChart({
  data,
  range,
}: {
  data: AdminDashboard;
  range: AdminRange;
}) {
  const enrollments = useMemo<LinePoint[]>(
    () =>
      data.analytics.enrollments.map((point) => ({
        label: shortDate(point.date),
        value: point.value,
        hint: `${point.date}: ${point.value} enrolled`,
      })),
    [data.analytics.enrollments]
  );

  const signups = useMemo<LinePoint[]>(
    () =>
      data.analytics.signups.map((point) => ({
        label: shortDate(point.date),
        value: point.value,
        hint: `${point.date}: ${point.value} signed up`,
      })),
    [data.analytics.signups]
  );

  const total = enrollments.reduce((sum, point) => sum + point.value, 0);

  return (
    <section className="rounded-card border border-line bg-surface px-5 py-5 sm:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-4">
        <div>
          <p className="label pb-1.5">Enrollments</p>
          <p className="text-[13px] text-ink-muted">
            Course joins · {rangeLabel(range)}
          </p>
        </div>
        <p className="font-mono text-lg tabular-nums text-ink">{total}</p>
      </div>

      <CurlyLine
        data={enrollments}
        height={124}
        ariaLabel="Enrollments over the selected range"
      />

      <div className="mt-5 border-t border-line pt-4">
        <div className="flex items-baseline justify-between gap-3 pb-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            Signups, live window
          </p>
          <Link href="/admin/students" className="text-sm text-pine hover:text-pine-deep">
            Roster
          </Link>
        </div>
        <LiveLine
          data={signups}
          size={14}
          height={116}
          ariaLabel="Recent daily signups"
        />
      </div>
    </section>
  );
}

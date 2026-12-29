"use client";

import type { ReactNode } from "react";
import CountUp from "@/components/bits/count-up";
import { formatPrice } from "@/lib/utils";
import type { AdminDashboard } from "@/types/dashboard";

/**
 * The vital-signs band: six numbers the operator checks before
 * reading anything else, on the one dark surface in the console. The
 * growth line rides in the header of the band because it is the
 * context that makes the six make sense.
 */
export function PlatformMetrics({ data }: { data: AdminDashboard }) {
  const items: Array<{
    label: string;
    value: ReactNode;
    note: string;
  }> = [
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
  ];

  return (
    <section className="rounded-card bg-pine px-6 py-6 sm:px-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pb-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-paper/70">
          Vital signs
        </p>
        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-paper/70">
          +{data.growth.signups7d} signups · +{data.growth.enrollments7d} enrollments ·
          last 7 days
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((item) => (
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
  );
}

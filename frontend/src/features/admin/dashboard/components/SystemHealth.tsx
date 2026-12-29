"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import type { AdminDashboard, SystemHealthItem } from "@/types/dashboard";

/**
 * The platform's component checks with their reasons attached, plus
 * the risk flags that need an operator (empty courses, paid orders
 * that never produced a seat). Both come from the same payload, so
 * this panel cannot disagree with System Health's own page.
 */

const HEALTH_TONE: Record<SystemHealthItem["status"], string> = {
  operational: "bg-pine",
  attention: "bg-amber",
  critical: "bg-clay",
};

const HEALTH_ROW: Record<SystemHealthItem["status"], string> = {
  operational: "text-pine",
  attention: "text-amber",
  critical: "text-clay",
};

export function SystemHealth({ data }: { data: AdminDashboard }) {
  const flags = data.riskFlags;
  const flagCount =
    flags.emptyContentCourses.length + flags.paidOrdersWithoutEnrollment;

  return (
    <section
      id="system-health"
      className="scroll-mt-24 rounded-card border border-line bg-surface px-5 py-5 sm:px-6"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <p className="label flex items-center gap-2">
          <Icon name="target" size={13} />
          System health
        </p>
        <Link href="/admin/health" className="text-sm text-pine hover:text-pine-deep">
          Probes
        </Link>
      </div>

      <ul className="flex flex-col">
        {data.systemHealth.map((item) => (
          <li
            key={item.key}
            className="flex items-start gap-3 border-t border-line py-3 first:border-t-0 first:pt-4"
          >
            <span
              aria-hidden
              className={cn(
                "mt-1.5 size-2 shrink-0 rounded-full",
                HEALTH_TONE[item.status]
              )}
            />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-ink">
                {item.label}
              </span>
              <span className="block text-[13px] leading-5 text-ink-muted">
                {item.detail}
              </span>
            </span>
            <span
              className={cn(
                "shrink-0 font-mono text-[10px] uppercase tracking-[0.1em]",
                HEALTH_ROW[item.status]
              )}
            >
              {item.status}
            </span>
          </li>
        ))}
      </ul>

      {flagCount > 0 ? (
        <div className="mt-4 rounded-(--radius-control) border border-clay/40 bg-clay-soft px-4 py-3">
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-clay">
            <Icon name="alert" size={13} />
            {flagCount} risk flag{flagCount === 1 ? "" : "s"}
          </p>
          <ul className="mt-2 flex flex-col gap-1 text-[13px] leading-5 text-ink">
            {flags.emptyContentCourses.length > 0 ? (
              <li>
                <Link href="/admin/courses" className="link-underline text-clay">
                  {flags.emptyContentCourses.length} empty course
                  {flags.emptyContentCourses.length === 1 ? "" : "s"}
                </Link>{" "}
                visible to students
              </li>
            ) : null}
            {flags.paidOrdersWithoutEnrollment > 0 ? (
              <li>
                <Link href="/admin/orders" className="link-underline text-clay">
                  {flags.paidOrdersWithoutEnrollment} paid order
                  {flags.paidOrdersWithoutEnrollment === 1 ? "" : "s"} without
                  an enrollment
                </Link>
              </li>
            ) : null}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

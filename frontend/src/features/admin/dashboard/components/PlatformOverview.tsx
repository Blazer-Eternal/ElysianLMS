"use client";

import { ButtonLink } from "@/components/ui/button";
import RubberSegment from "@/components/bits/rubber-segment";
import { RANGE_ITEMS } from "@/features/admin/dashboard/types";
import type { AdminRange } from "@/types/dashboard";

/**
 * The console's masthead: what this screen is, the window everything
 * below answers to, and the three doors out to the sections the
 * operator visits most. The range switcher lives here because it is a
 * statement about the page ("these numbers are for 30 days"), not a
 * property of any one chart.
 */
export function PlatformOverview({
  range,
  onRangeChange,
}: {
  range: AdminRange;
  onRangeChange: (range: AdminRange) => void;
}) {
  return (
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

      <div className="flex flex-col items-start gap-3 sm:items-end">
        <RubberSegment
          size="sm"
          aria-label="Analytics date range"
          items={RANGE_ITEMS}
          value={range}
          onChange={(value) => onRangeChange(value as AdminRange)}
          trackColor="var(--surface-muted)"
          thumbColor="var(--pine)"
          textColor="var(--ink-muted)"
          activeTextColor="var(--paper)"
        />
        <div className="flex flex-wrap gap-2.5">
          <ButtonLink href="/admin/analytics" variant="secondary" iconEnd="arrow-right">
            Analytics
          </ButtonLink>
          <ButtonLink href="/admin/orders" variant="secondary" iconEnd="arrow-right">
            Orders
          </ButtonLink>
          <ButtonLink href="/admin/users" variant="secondary" iconEnd="arrow-right">
            Users
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}

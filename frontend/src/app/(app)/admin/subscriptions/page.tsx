"use client";

import { AdminGate } from "@/features/admin/admin-gate";
import { AdminSection, WaveNotice } from "@/features/admin/section";
import { EmptyState } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icon";

/**
 * The platform sells courses once, today. Recurring billing is a
 * different money system (plans, renewals, dunning, proration), so
 * this page documents the intended model rather than pretending a
 * subscription ledger exists behind it.
 */

const SHAPE = [
  {
    icon: "repeat" as const,
    title: "Plans, not seats",
    detail:
      "Monthly and annual tiers that unlock a course pool rather than buying courses individually.",
  },
  {
    icon: "clock" as const,
    title: "Renewal & dunning",
    detail:
      "Auto-renew on the billing date, with a grace window and a dunning sequence before access lapses.",
  },
  {
    icon: "wallet" as const,
    title: "Proration on change",
    detail:
      "Upgrades credit the current period; downgrades take effect at the next boundary, never mid-cycle.",
  },
];

export default function AdminSubscriptionsPage() {
  return (
    <AdminGate>
      <AdminSection
        eyebrow="Financial management"
        title="Subscriptions"
        description="Recurring access billing. Not sold today; the model this page will administer is written down first."
      >
        <EmptyState
          icon="repeat"
          title="No subscriptions are being sold"
          description="Every purchase on the platform is a one-time course sale, settled through eSewa or Khalti. There is no plan, renewal or lapse to administer, so there is nothing honest to list."
        />

        <div className="grid gap-4 sm:grid-cols-3">
          {SHAPE.map((item) => (
            <div
              key={item.title}
              className="rounded-card border border-line bg-surface px-5 py-4"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-surface-muted text-ink-muted">
                <Icon name={item.icon} size={16} />
              </span>
              <p className="mt-3 font-sans text-[15px] font-semibold text-ink">
                {item.title}
              </p>
              <p className="mt-1 text-[13px] leading-5 text-ink-muted">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        <WaveNotice
          title="Subscription billing engine"
          points={[
            "Plan catalog with prices, intervals and included course pools",
            "Renewal, grace and dunning lifecycle per subscriber",
            "MRR, churn and lifetime value on the analytics page",
            "Portal redirects for eSewa/Khalti recurring mandates",
          ]}
        >
          Launching this needs schema (plans, subscriptions, invoices),
          gateway recurring support and a lifecycle worker, which is why
          it is scoped as its own wave instead of a form on this page.
        </WaveNotice>
      </AdminSection>
    </AdminGate>
  );
}

"use client";

import { useMemo } from "react";
import { AdminGate } from "@/features/admin/admin-gate";
import {
  AdminSection,
  AdminTable,
  ChartPanel,
  Metric,
  MetricGrid,
  WaveNotice,
  type AdminColumn,
} from "@/features/admin/section";
import { useAdminOrders } from "@/features/admin/queries";
import { Badge, EmptyState, ErrorState, Skeleton } from "@/components/ui/primitives";
import { toApiError } from "@/lib/api-client";
import { formatPrice, timeAgo } from "@/lib/utils";
import type { AdminOrder } from "@/types/admin";

/**
 * The audit trail, as far as it exists. Every order state change the
 * console makes writes a note into that order's gateway response
 * (`source: admin-console`), so those notes are the one queryable
 * record of an admin acting. Everything else about admin activity has
 * nowhere to land yet, which is what the queue below builds.
 */

interface AuditRow {
  id: string;
  action: string;
  target: string;
  amount: string;
  at: string;
  source: string;
}

const COLUMNS: AdminColumn<AuditRow>[] = [
  {
    key: "action",
    header: "Action",
    render: (row) => (
      <div className="min-w-0">
        <p className="font-medium">{row.action}</p>
        <p className="text-[13px] text-ink-muted">{row.target}</p>
      </div>
    ),
  },
  {
    key: "amount",
    header: "Amount",
    render: (row) => (
      <span className="font-mono tabular-nums">{row.amount}</span>
    ),
    hideBelow: "sm",
  },
  {
    key: "at",
    header: "When",
    render: (row) => (
      <span className="font-mono text-[13px] tabular-nums text-ink-muted">
        {row.at}
      </span>
    ),
    hideBelow: "md",
  },
  {
    key: "source",
    header: "Source",
    render: (row) => <Badge tone="neutral">{row.source}</Badge>,
    hideBelow: "lg",
  },
];

const ACTION_LABEL: Record<string, string> = {
  paid: "Payment confirmed",
  failed: "Order marked failed",
  refunded: "Order refunded",
};

function noteSource(order: AdminOrder): string | null {
  const response = order.gatewayResponse;
  if (response && typeof response === "object" && "source" in response) {
    const source = (response as { source?: unknown }).source;
    if (typeof source === "string") return source;
  }
  return null;
}

export default function AdminAuditLogsPage() {
  const pending = useAdminOrders("pending");
  const paid = useAdminOrders("paid");
  const refunded = useAdminOrders("refunded");

  const loading = pending.isLoading || paid.isLoading || refunded.isLoading;
  const error = pending.error ?? paid.error ?? refunded.error;

  const rows = useMemo<AuditRow[]>(() => {
    const all = [
      ...(pending.data ?? []),
      ...(paid.data ?? []),
      ...(refunded.data ?? []),
    ];
    return all
      .sort(
        (a, b) =>
          +new Date(b.paidAt ?? b.refundedAt ?? b.createdAt) -
          +new Date(a.paidAt ?? a.refundedAt ?? a.createdAt)
      )
      .filter((order) => noteSource(order) !== null)
      .map((order) => ({
        id: `${order.id}-${order.status}`,
        action: ACTION_LABEL[order.status] ?? `Order moved to ${order.status}`,
        target: `${order.course.title} · ${order.user.name} · #${order.id}`,
        amount: formatPrice(order.amount),
        at: timeAgo(order.paidAt ?? order.refundedAt ?? order.createdAt),
        source: noteSource(order) ?? "unknown",
      }))
      .slice(0, 40);
  }, [pending.data, paid.data, refunded.data]);

  return (
    <AdminGate>
      <AdminSection
        eyebrow="System"
        title="Audit Logs"
        description="Who did what, when, and why. Today only one kind of act is recorded, and this page shows exactly that instead of an empty promise."
      >
        <MetricGrid>
          <Metric
            label="Recorded events"
            value={loading ? "…" : rows.length}
            hint="order actions carrying an admin note"
            icon="history"
          />
          <Metric
            label="Event types"
            value="3"
            hint="confirm, fail, refund"
            icon="checklist"
          />
          <Metric
            label="Actor attribution"
            value="none"
            hint="notes name the console, not the person"
            tone="attention"
            icon="user"
          />
          <Metric
            label="Retention"
            value="forever"
            hint="notes live on the order row itself"
            icon="layers"
          />
        </MetricGrid>

        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : error ? (
          <ErrorState
            title={toApiError(error).status === 403 ? "Admins only" : "Audit data unavailable"}
            description={toApiError(error).message}
          />
        ) : rows.length === 0 ? (
          <EmptyState
            icon="history"
            title="No admin actions have been recorded"
            description="Confirming, failing or refunding an order writes the first note. Once money moves through the console, its trail appears here."
          />
        ) : (
          <ChartPanel
            title="Recorded events"
            subtitle="Order state changes made from this console, newest first."
            bodyClassName="px-3 py-3 sm:px-4"
          >
            <AdminTable
              columns={COLUMNS}
              rows={rows}
              rowKey={(row) => row.id}
              caption="Admin actions on record"
            />
          </ChartPanel>
        )}

        <WaveNotice
          title="Full audit log"
          points={[
            "Every admin mutation: role changes, deletions, moderation, grants",
            "Actor identity per event, not just the console",
            "Before/after values so a change can be reverted precisely",
            "Filter by actor, action, target and date; export for compliance",
          ]}
        >
          The pattern is proven (notes already ride the order rows), but
          a real audit log needs one append-only table written by
          middleware, so every guarded route records itself without
          each controller remembering to. That is part of the system
          wave alongside settings.
        </WaveNotice>
      </AdminSection>
    </AdminGate>
  );
}

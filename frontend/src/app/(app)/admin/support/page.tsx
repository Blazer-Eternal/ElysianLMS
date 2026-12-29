"use client";

import { AdminGate } from "@/features/admin/admin-gate";
import { AdminSection, WaveNotice } from "@/features/admin/section";
import { EmptyState, Badge } from "@/components/ui/primitives";

/**
 * Support has no ticket system yet: there is no table, no endpoint and
 * no inbox to triage, so the page records the workflow the first
 * version has to implement rather than showing an empty grid.
 */

const SEVERITIES = [
  {
    tone: "negative" as const,
    label: "urgent",
    detail: "Payment taken without access, account locked out, data at risk.",
    sla: "4h first response",
  },
  {
    tone: "attention" as const,
    label: "high",
    detail: "Video will not play, progress not saving, certificate missing.",
    sla: "1 business day",
  },
  {
    tone: "neutral" as const,
    label: "normal",
    detail: "Questions about a course, refunds within policy, feature requests.",
    sla: "2 business days",
  },
];

export default function AdminSupportPage() {
  return (
    <AdminGate>
      <AdminSection
        eyebrow="Platform management"
        title="Support Tickets"
        description="Where learner and instructor problems land, get owned and get closed. The queue does not exist yet."
      >
        <EmptyState
          icon="help"
          title="No ticket queue exists"
          description="There is no table, endpoint or inbox for support requests today. Contact happens over email, which means nothing here could be triaged, assigned or audited."
        />

        <div className="rounded-card border border-line bg-surface">
          <div className="border-b border-line px-5 py-4 sm:px-6">
            <h3 className="font-sans text-[15px] font-semibold text-ink">
              The first version triages like this
            </h3>
            <p className="text-[13px] text-ink-muted">
              Severity is chosen by the reporter, adjustable by the agent.
            </p>
          </div>
          <ul className="divide-y divide-line">
            {SEVERITIES.map((item) => (
              <li
                key={item.label}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 sm:px-6"
              >
                <Badge tone={item.tone}>{item.label}</Badge>
                <span className="min-w-0 flex-1 text-sm text-ink">
                  {item.detail}
                </span>
                <span className="font-mono text-[12px] tabular-nums text-ink-muted">
                  {item.sla}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <WaveNotice
          title="Ticket system"
          points={[
            "Threaded conversation per ticket, with attachment support",
            "Assignment, status transitions and internal notes",
            "Canned replies for the recurring 80% (refunds, access, certificates)",
            "Satisfaction score after close, tied to the severity SLA",
          ]}
        >
          Built with the notifications service wave, since both need the
          same fan-out and inbox primitives; the difference is this queue
          is worked by admins while the inbox is read by everyone.
        </WaveNotice>
      </AdminSection>
    </AdminGate>
  );
}

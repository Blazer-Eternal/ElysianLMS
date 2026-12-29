"use client";

import { AdminGate } from "@/features/admin/admin-gate";
import {
  AdminSection,
  AdminTable,
  ChartPanel,
  WaveNotice,
  type AdminColumn,
} from "@/features/admin/section";
import { Badge, EmptyState } from "@/components/ui/primitives";

/**
 * The reports shelf: scheduled, exportable documents, as opposed to
 * Analytics, which answers questions live. Nothing here can be
 * generated yet because no aggregation endpoint exists; the catalog
 * below is the build order, not a preview of a working feature.
 */

interface PlannedReport {
  id: string;
  name: string;
  cadence: string;
  format: string;
  answers: string;
}

const REPORTS: PlannedReport[] = [
  {
    id: "revenue",
    name: "Revenue statement",
    cadence: "monthly",
    format: "CSV + PDF",
    answers: "gross, refunds, net, per gateway and per course",
  },
  {
    id: "instructor",
    name: "Instructor accruals",
    cadence: "per payout run",
    format: "CSV",
    answers: "who is owed what, before the run executes",
  },
  {
    id: "catalog",
    name: "Catalog health",
    cadence: "weekly",
    format: "PDF",
    answers: "empty courses, unrated courses, stale drafts",
  },
  {
    id: "learning",
    name: "Learning outcomes",
    cadence: "monthly",
    format: "CSV",
    answers: "completion, assessment pass rates, drop-off points",
  },
  {
    id: "growth",
    name: "Growth cohort",
    cadence: "weekly",
    format: "CSV",
    answers: "signups, activation and retention by week of join",
  },
];

const COLUMNS: AdminColumn<PlannedReport>[] = [
  {
    key: "name",
    header: "Report",
    render: (row) => (
      <div className="min-w-0">
        <p className="font-medium">{row.name}</p>
        <p className="text-[13px] text-ink-muted">{row.answers}</p>
      </div>
    ),
  },
  {
    key: "cadence",
    header: "Cadence",
    render: (row) => <Badge tone="neutral">{row.cadence}</Badge>,
    hideBelow: "sm",
  },
  {
    key: "format",
    header: "Format",
    render: (row) => (
      <span className="font-mono text-[13px] text-ink-muted">{row.format}</span>
    ),
    hideBelow: "md",
  },
  {
    key: "status",
    header: "Status",
    render: () => <Badge tone="attention">queued</Badge>,
    hideBelow: "lg",
  },
];

export default function AdminReportsPage() {
  return (
    <AdminGate>
      <AdminSection
        eyebrow="Platform management"
        title="Reports"
        description="Documents you export and file, as opposed to Analytics, which you read live. The shelf is designed; the generator is queued."
      >
        <EmptyState
          icon="document"
          title="No report can be generated yet"
          description="Every number below is already visible on Analytics in real time. What does not exist is an aggregation endpoint that renders a period into a file, so there is nothing to download."
        />

        <ChartPanel
          title="Build order"
          subtitle="Each report maps to one aggregation query; they ship in this sequence."
          bodyClassName="px-3 py-3 sm:px-4"
        >
          <AdminTable
            columns={COLUMNS}
            rows={REPORTS}
            rowKey={(row) => row.id}
            caption="Planned reports"
          />
        </ChartPanel>

        <p className="text-[13px] leading-5 text-ink-muted">
          For live numbers right now,{" "}
          <a href="/admin/analytics" className="link-underline text-pine">
            Analytics
          </a>{" "}
          carries the same revenue, enrollment and catalog series with
          range switching, and every chart here reads from the same
          dashboard endpoint it will.
        </p>

        <WaveNotice
          title="Reporting service"
          points={[
            "Period rendering: pick a window, get a file",
            "Scheduled delivery to an email inbox (the first email feature)",
            "Signed, expiring download links",
            "Audit row per generation: who exported what, when",
          ]}
        >
          Reports are the first feature that must run outside a request
          (a monthly statement should not hold an HTTP connection), so
          they arrive with the jobs infrastructure rather than as a
          controller.
        </WaveNotice>
      </AdminSection>
    </AdminGate>
  );
}

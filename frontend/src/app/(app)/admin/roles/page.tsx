"use client";

import { AdminGate } from "@/features/admin/admin-gate";
import {
  AdminSection,
  Metric,
  MetricGrid,
  WaveNotice,
} from "@/features/admin/section";
import { useAdminDashboard } from "@/features/dashboards/queries";
import { Badge, ErrorState, Skeleton } from "@/components/ui/primitives";
import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/**
 * What each role can actually do — read off the route guards that
 * enforce it, not off a policy document. The matrix is the whole
 * permission model of the platform today: three roles, no exceptions,
 * every row backed by middleware someone can point at.
 */

interface Capability {
  label: string;
  detail: string;
  student: boolean;
  teacher: boolean;
  admin: boolean;
}

const CAPABILITIES: Capability[] = [
  {
    label: "Browse & search the catalog",
    detail: "public routes, no session needed",
    student: true,
    teacher: true,
    admin: true,
  },
  {
    label: "Enroll & purchase",
    detail: "free self-serve, paid through checkout",
    student: true,
    teacher: true,
    admin: true,
  },
  {
    label: "Learn, quiz, earn certificates",
    detail: "scoped to your own enrollments",
    student: true,
    teacher: true,
    admin: true,
  },
  {
    label: "Write course reviews",
    detail: "only on courses you completed",
    student: true,
    teacher: true,
    admin: true,
  },
  {
    label: "Apply to teach",
    detail: "reviewed by an admin, one decision per application",
    student: true,
    teacher: true,
    admin: true,
  },
  {
    label: "Create & edit courses",
    detail: "owner-scoped: sections, lessons, quizzes",
    student: false,
    teacher: true,
    admin: true,
  },
  {
    label: "See own roster & revenue",
    detail: "course staff endpoints check membership",
    student: false,
    teacher: true,
    admin: true,
  },
  {
    label: "Moderate any course status",
    detail: "publish, reject with a note, archive",
    student: false,
    teacher: false,
    admin: true,
  },
  {
    label: "Manage every account",
    detail: "assign roles, suspend, remove",
    student: false,
    teacher: false,
    admin: true,
  },
  {
    label: "Reconcile orders & refund",
    detail: "confirm, fail, refund with an audit note",
    student: false,
    teacher: false,
    admin: true,
  },
  {
    label: "Grant & revoke enrollments",
    detail: "comps and scholarships",
    student: false,
    teacher: false,
    admin: true,
  },
  {
    label: "Broadcast notifications",
    detail: "fanned out to all, students or teachers",
    student: false,
    teacher: false,
    admin: true,
  },
];

function Cell({ allowed }: { allowed: boolean }) {
  return (
    <td className="px-3 py-3 text-center">
      {allowed ? (
        <span className="inline-flex size-6 items-center justify-center rounded-full bg-pine-soft text-pine">
          <Icon name="check" size={14} strokeWidth={2.25} />
        </span>
      ) : (
        <span className="font-mono text-sm text-ink-muted" aria-label="not permitted">
          —
        </span>
      )}
    </td>
  );
}

export default function AdminRolesPage() {
  const dashboard = useAdminDashboard();
  const totals = dashboard.data?.totals;

  return (
    <AdminGate>
      <AdminSection
        eyebrow="User management"
        title="Roles & Permissions"
        description="Three roles, enforced at the route. Every mark below is a guard in middleware, not a promise in a doc."
      >
        {dashboard.isLoading ? (
          <div className="flex flex-col gap-6">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-72 w-full" />
          </div>
        ) : dashboard.isError ? (
          <ErrorState
            title={toSafeTitle(dashboard.error)}
            description="Role counts come from the platform dashboard."
          />
        ) : (
          <MetricGrid>
            <Metric
              label="Students"
              value={totals?.students ?? 0}
              hint="learn, purchase, review"
              icon="cap"
            />
            <Metric
              label="Teachers"
              value={totals?.teachers ?? 0}
              hint="own the courses they publish"
              icon="book"
            />
            <Metric
              label="Admins"
              value={totals?.admins ?? 0}
              hint="full platform scope"
              icon="shield"
            />
            <Metric
              label="Suspended"
              value={totals?.bannedUsers ?? 0}
              hint="blocked at sign-in regardless of role"
              tone={(totals?.bannedUsers ?? 0) > 0 ? "negative" : "neutral"}
              icon="alert"
            />
          </MetricGrid>
        )}

        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <caption className="sr-only">
              Platform capabilities by role
            </caption>
            <thead>
              <tr className="border-b border-line">
                <th
                  scope="col"
                  className="px-4 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted"
                >
                  Capability
                </th>
                {(["student", "teacher", "admin"] as const).map((role) => (
                  <th
                    key={role}
                    scope="col"
                    className="px-3 py-3 text-center font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted"
                  >
                    {role}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CAPABILITIES.map((capability) => (
                <tr key={capability.label} className="border-b border-line last:border-0">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-ink">{capability.label}</p>
                    <p className="text-[13px] text-ink-muted">{capability.detail}</p>
                  </td>
                  <Cell allowed={capability.student} />
                  <Cell allowed={capability.teacher} />
                  <Cell allowed={capability.admin} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="info">schema: role enum</Badge>
          <span className="text-[13px] leading-5 text-ink-muted">
            Roles are a database enum today, so changing one is a
            migration, which is exactly why custom roles are queued
            rather than faked.
          </span>
        </div>

        <WaveNotice
          title="Custom roles & per-role toggles"
          points={[
            "Role table replaces the enum, with a backfill migration",
            "Capability toggles map roles to route guards",
            "Assistant role becomes a first-class entry",
          ]}
        >
          Until then this page stays an accurate mirror of the three roles
          that exist: adding a switch here that the middleware does not
          enforce would be a lie in the UI.
        </WaveNotice>
      </AdminSection>
    </AdminGate>
  );
}

function toSafeTitle(error: unknown): string {
  const status =
    typeof error === "object" && error !== null && "status" in error
      ? (error as { status?: number }).status
      : undefined;
  return status === 403 ? "Admins only" : "Role counts unavailable";
}

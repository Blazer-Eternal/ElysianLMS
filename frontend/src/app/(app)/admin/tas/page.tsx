"use client";

import { AdminGate } from "@/features/admin/admin-gate";
import {
  AdminSection,
  Metric,
  MetricGrid,
  WaveNotice,
} from "@/features/admin/section";
import { EmptyState } from "@/components/ui/primitives";

/**
 * Teaching Assistants have no home in the role system yet: the database
 * knows student, teacher and admin, and nothing in between. This page
 * exists anyway — as the honest statement of that fact, plus the shape
 * the queue will take once the TA role ships with roles & permissions.
 */

export default function AdminTasPage() {
  return (
    <AdminGate>
      <AdminSection
        eyebrow="User management"
        title="Teaching Assistants"
        description="Learners who help run a course without owning it: grading support, discussion triage, roster help."
      >
        <MetricGrid>
          <Metric label="Assistants" value={0} hint="no TA accounts can exist yet" icon="user" />
          <Metric label="Supported courses" value={0} hint="assignment model not built" icon="book" />
          <Metric label="Pending invitations" value={0} hint="invitations arrive with the role" icon="mail" />
          <Metric label="Role in schema" value="none" hint="student · teacher · admin today" icon="shield" />
        </MetricGrid>

        <EmptyState
          icon="user"
          title="No teaching assistants yet"
          description="The role itself does not exist in the platform's permission model, so there is nothing to list. When it lands, invitations, course assignments and a scoped permission set all appear here."
        />

        <WaveNotice
          title="The TA role ships with Roles & Permissions"
          points={[
            "Assistants inherit course staff access, never platform admin",
            "One assistant can serve several courses",
            "Permissions are role-defined, not per-user overrides",
          ]}
        >
          Roles & Permissions will add the assistant role to the schema, the
          signup flow and the course-staff guards in one migration, then
          this page fills itself from the same roster as every other
          people view.
        </WaveNotice>
      </AdminSection>
    </AdminGate>
  );
}

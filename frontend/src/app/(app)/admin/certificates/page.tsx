"use client";

import { AdminGate } from "@/features/admin/admin-gate";
import { AdminSection, WaveNotice } from "@/features/admin/section";
import { EmptyState } from "@/components/ui/primitives";

/**
 * Certificates are issued to students for finished courses and read
 * back through their own account. There is no platform ledger yet, and
 * inventing counts here would be worse than showing the gap: so this
 * page states exactly what exists and what the ledger will answer.
 */

export default function AdminCertificatesPage() {
  return (
    <AdminGate>
      <AdminSection
        eyebrow="Academic management"
        title="Certificates"
        description="Completion credentials students earn and employers verify. Issued per course, owned by the student."
      >
        <EmptyState
          icon="trophy"
          title="No platform certificate ledger yet"
          description="Certificates are minted when a student completes a course and live in their own account. Counting, auditing and revoking them needs an endpoint that lists them across accounts, which does not exist."
        />

        <WaveNotice
          title="Certificate ledger & verification"
          points={[
            "Every certificate with its holder, course, grade and issue date",
            "Public verification by certificate code",
            "Bulk revoke on course retraction or academic dishonesty",
            "Issuance rate per course: who actually finishes",
          ]}
        >
          The issuance path itself works end to end today: complete the
          lessons, pass the final assessment, receive the certificate in
          your own dashboard. Only the administrator&apos;s view over other
          people&apos;s certificates is missing.
        </WaveNotice>
      </AdminSection>
    </AdminGate>
  );
}

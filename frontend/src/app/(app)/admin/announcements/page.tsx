"use client";

import { AdminGate } from "@/features/admin/admin-gate";
import { AdminSection, WaveNotice } from "@/features/admin/section";
import { EmptyState } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icon";

/**
 * Announcements are the site-wide banner: persistent, dismissible,
 * visible to everyone until they expire. Notifications are private
 * inbox messages. The distinction is the whole reason these are two
 * sections instead of one, and it is written out here because the
 * product needs both.
 */

const COMPARE = [
  {
    icon: "megaphone" as const,
    title: "Announcement (this page)",
    detail:
      "One banner at the top of the site. Everyone sees the same thing until its expiry date; dismissal is remembered per account.",
  },
  {
    icon: "bell" as const,
    title: "Notification (next door)",
    detail:
      "A private inbox row, targeted by audience, with its own read state. Nobody else sees whether you read it.",
  },
];

export default function AdminAnnouncementsPage() {
  return (
    <AdminGate>
      <AdminSection
        eyebrow="Platform management"
        title="Announcements"
        description="The site-wide banner: scheduled maintenance, catalog launches, policy changes. One message, everyone sees it."
      >
        <EmptyState
          icon="megaphone"
          title="No announcement is live"
          description="Nothing is being displayed site-wide right now. The banner component and its dismissal both exist in the product; what is missing is the admin endpoint that sets its text, window and audience."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          {COMPARE.map((item) => (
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
          title="Announcement scheduling"
          points={[
            "Text, optional link, start and expiry window",
            "Priority when two overlap: only one banner renders",
            "Per-role visibility (students during exams, everyone for launches)",
            "Dismissal ledger: who saw it and who cleared it",
          ]}
        >
          The banner reads from a single platform-settings key today, set
          in code. Giving it an editor means a settings service, which is
          also what the Settings section is waiting on.
        </WaveNotice>
      </AdminSection>
    </AdminGate>
  );
}

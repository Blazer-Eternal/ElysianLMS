"use client";

import { AdminGate } from "@/features/admin/admin-gate";
import { AdminSection, WaveNotice } from "@/features/admin/section";
import { Badge } from "@/components/ui/primitives";
import { Icon, type IconName } from "@/components/ui/icon";

/**
 * Platform configuration, read-only: everything the system currently
 * decides in code, named honestly. An editable settings service is
 * queued; until it exists, a form that cannot persist would be worse
 * than a list that cannot lie. Personal appearance settings are the
 * user's own and live at /settings.
 */

interface SettingGroup {
  icon: IconName;
  title: string;
  note: string;
  rows: Array<{ key: string; value: string }>;
}

const GROUPS: SettingGroup[] = [
  {
    icon: "money",
    title: "Commerce",
    note: "How money moves today.",
    rows: [
      { key: "Display currency", value: "USD (prices authored per course)" },
      { key: "Gateways", value: "eSewa, Khalti" },
      { key: "Reconciliation", value: "manual, admin-confirmed with a note" },
      { key: "Refunds", value: "full amount, admin-initiated" },
      { key: "Coupons & subscriptions", value: "not built (see their sections)" },
    ],
  },
  {
    icon: "lock",
    title: "Authentication",
    note: "How sessions work, including the deliberate choices.",
    rows: [
      { key: "Access token", value: "JWT, 15 minutes, held in memory" },
      { key: "Refresh token", value: "rotating, stored with the account" },
      { key: "Sessions", value: "database-backed, multi-device by design" },
      { key: "Sign-out everywhere", value: "available from Account" },
      { key: "Password policy", value: "8+ characters, at least one letter and number" },
    ],
  },
  {
    icon: "shield",
    title: "Accounts & roles",
    note: "Who can be what.",
    rows: [
      { key: "Roles", value: "student, teacher, admin (schema enum)" },
      { key: "Signup consent", value: "terms and privacy required" },
      { key: "Profile fields", value: "name, headline, bio, phone, country, language" },
      { key: "Banning", value: "blocks sign-in, keeps the record" },
      { key: "Teaching access", value: "application reviewed by an admin" },
    ],
  },
  {
    icon: "book",
    title: "Publishing",
    note: "How a course reaches students.",
    rows: [
      { key: "Lifecycle", value: "draft → pending → published (admin decides)" },
      { key: "Rejection", value: "returned to owner, decision on record" },
      { key: "Reviews", value: "enrolled students only, after completion" },
      { key: "Certificates", value: "issued on course completion" },
      { key: "Assessments", value: "auto-graded quizzes per lesson" },
    ],
  },
  {
    icon: "mail",
    title: "Channels",
    note: "How the platform reaches people.",
    rows: [
      { key: "Notifications", value: "in-app inbox, audience-targeted" },
      { key: "Email", value: "development console echo (no SMTP)" },
      { key: "Password recovery", value: "token returned in dev responses" },
      { key: "Announcements", value: "not built (see Announcements)" },
    ],
  },
];

export default function AdminSettingsPage() {
  return (
    <AdminGate>
      <AdminSection
        eyebrow="System"
        title="Settings"
        description="The platform's current configuration, read off the behavior that actually ships. Editing arrives with the settings service."
        actions={
          <a
            href="/settings"
            className="link-underline flex items-center gap-1.5 text-sm text-pine"
          >
            <Icon name="user" size={15} />
            Personal preferences
          </a>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="info">read-only</Badge>
          <Badge tone="neutral">5 groups</Badge>
          <span className="text-[13px] leading-5 text-ink-muted">
            Every value below is enforced in code today. Changing one
            requires a deploy, which is exactly the problem the editable
            version solves.
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {GROUPS.map((group) => (
            <div
              key={group.title}
              className="rounded-card border border-line bg-surface"
            >
              <div className="flex items-center gap-3 border-b border-line px-5 py-4">
                <span className="flex size-8 items-center justify-center rounded-full bg-surface-muted text-ink-muted">
                  <Icon name={group.icon} size={16} />
                </span>
                <div className="min-w-0">
                  <h3 className="font-sans text-[15px] font-semibold text-ink">
                    {group.title}
                  </h3>
                  <p className="text-[13px] text-ink-muted">{group.note}</p>
                </div>
              </div>
              <dl className="divide-y divide-line">
                {group.rows.map((row) => (
                  <div
                    key={row.key}
                    className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-2.5"
                  >
                    <dt className="text-[13px] text-ink-muted">{row.key}</dt>
                    <dd className="text-right text-[13px] font-medium text-ink">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        <WaveNotice
          title="Editable platform settings"
          points={[
            "Platform name, support address and default currency",
            "Signup policy: invite-only, open, or terms-version gated",
            "Gateway credentials stored as secrets, not in code",
            "Feature flags: subscriptions, coupons, announcements",
            "Maintenance mode with a scheduled window",
          ]}
        >
          Each group above becomes a form the moment a settings table
          exists behind it. The values are already centralized in the
          backend config, so the migration is mechanical: read from the
          table, fall back to today&apos;s constants.
        </WaveNotice>
      </AdminSection>
    </AdminGate>
  );
}

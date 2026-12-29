"use client";

import { useMemo, useState, type FormEvent } from "react";
import { AdminGate } from "@/features/admin/admin-gate";
import {
  AdminSection,
  ChartPanel,
  Metric,
  MetricGrid,
  WaveNotice,
} from "@/features/admin/section";
import { useAdminDashboard } from "@/features/dashboards/queries";
import { useBroadcast } from "@/features/admin/mutations";
import { Select } from "@/features/teaching/select";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";
import { Badge, FormAlert } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/toast-provider";
import { toApiError } from "@/lib/api-client";

/**
 * The broadcast desk. A message here fans out server-side into the
 * inboxes of the chosen audience; the audience size comes from the
 * same dashboard counts everyone else reads, so the preview cannot
 * drift from what actually receives the note.
 */

const AUDIENCES = [
  {
    key: "all" as const,
    label: "Everyone",
    hint: "every non-banned account, students and staff alike",
  },
  {
    key: "students" as const,
    label: "Students",
    hint: "learner accounts only",
  },
  {
    key: "teachers" as const,
    label: "Teachers",
    hint: "instructor accounts only",
  },
];

export default function AdminNotificationsPage() {
  const dashboard = useAdminDashboard();
  const broadcast = useBroadcast();
  const { push } = useToast();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [audience, setAudience] = useState<(typeof AUDIENCES)[number]["key"]>("all");
  const [formError, setFormError] = useState("");
  const [lastSent, setLastSent] = useState<string | null>(null);

  const totals = dashboard.data?.totals;
  const audienceCount = useMemo(() => {
    if (!totals) return null;
    if (audience === "students") return totals.students;
    if (audience === "teachers") return totals.teachers;
    return totals.users;
  }, [audience, totals]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError("A title is required.");
      return;
    }
    broadcast.mutate(
      {
        title: trimmedTitle,
        ...(body.trim() ? { body: body.trim() } : {}),
        ...(link.trim() ? { link: link.trim() } : {}),
        audience,
      },
      {
        onSuccess: () => {
          const count = audienceCount ?? 0;
          setLastSent(
            `Delivered to ${count} account${count === 1 ? "" : "s"} in the "${AUDIENCES.find((item) => item.key === audience)?.label}" audience.`
          );
          push("Broadcast sent.", "success");
          setTitle("");
          setBody("");
          setLink("");
        },
        onError: (error) => setFormError(toApiError(error).message),
      }
    );
  };

  return (
    <AdminGate>
      <AdminSection
        eyebrow="Platform management"
        title="Notifications"
        description="In-app broadcast to a chosen audience. It lands in their notification inbox, not their email."
      >
        <MetricGrid>
          <Metric
            label="Reach: everyone"
            value={totals?.users ?? "—"}
            hint="all non-banned accounts"
            icon="users"
          />
          <Metric
            label="Reach: students"
            value={totals?.students ?? "—"}
            hint="learner accounts"
            icon="cap"
          />
          <Metric
            label="Reach: teachers"
            value={totals?.teachers ?? "—"}
            hint="instructor accounts"
            icon="book"
          />
          <Metric
            label="Suspended, excluded"
            value={totals?.bannedUsers ?? "—"}
            hint="banned accounts never receive broadcasts"
            icon="shield"
          />
        </MetricGrid>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <ChartPanel
            title="Compose broadcast"
            subtitle="Every message carries a title; the body and link are optional context."
          >
            <form onSubmit={submit} className="flex flex-col gap-4">
              {formError ? <FormAlert message={formError} /> : null}
              {lastSent ? (
                <p className="rounded-(--radius-control) border border-pine/40 bg-pine-soft px-3.5 py-2.5 text-sm text-pine">
                  {lastSent}
                </p>
              ) : null}

              <Input
                label="Title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Spring catalog is live"
                maxLength={200}
                required
                hint={`${title.length} / 200 characters`}
              />
              <Textarea
                label="Body"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Twelve new courses from the winter cohort, all reviewed and published."
                maxLength={2000}
                hint={`${body.length} / 2000 characters · optional`}
              />
              <Input
                label="Link"
                value={link}
                onChange={(event) => setLink(event.target.value)}
                placeholder="/search"
                maxLength={500}
                hint="Where the notification sends them · optional"
              />

              <Select
                label="Audience"
                value={audience}
                onChange={(event) =>
                  setAudience(event.target.value as (typeof AUDIENCES)[number]["key"])
                }
                hint={
                  AUDIENCES.find((item) => item.key === audience)?.hint ?? ""
                }
              >
                {AUDIENCES.map((item) => (
                  <option key={item.key} value={item.key}>
                    {item.label}
                    {audienceCount !== null && item.key === audience
                      ? ` (${audienceCount})`
                      : ""}
                  </option>
                ))}
              </Select>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  iconStart="send"
                  loading={broadcast.isPending}
                  disabled={broadcast.isPending}
                >
                  Send broadcast
                </Button>
                <span className="text-[13px] text-ink-muted">
                  {audienceCount !== null
                    ? `Goes to ${audienceCount} account${audienceCount === 1 ? "" : "s"}.`
                    : "Audience size loads with the dashboard."}
                </span>
              </div>
            </form>
          </ChartPanel>

          <ChartPanel
            title="How delivery works"
            subtitle="Fan-out happens in one transaction, per account."
          >
            <ol className="flex flex-col gap-4">
              {[
                {
                  title: "One row per recipient",
                  detail:
                    "The server writes an inbox entry for every targeted, non-banned account. Nobody is Bcc'd; each person reads their own copy.",
                },
                {
                  title: "Read state is personal",
                  detail:
                    "Marking the message read only clears it for that account. There is no global read receipt.",
                },
                {
                  title: "Links resolve internally",
                  detail:
                    "A link like /orders opens inside the app; external URLs are ignored by the notification renderer.",
                },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-pine-soft font-mono text-[12px] font-medium text-pine">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{step.title}</p>
                    <p className="text-[13px] leading-5 text-ink-muted">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
              <Badge tone="info">in-app only</Badge>
              <Badge tone="neutral">no email yet</Badge>
              <span className="text-[13px] text-ink-muted">
                Email delivery is its own integration and is deliberately
                not faked here.
              </span>
            </div>
          </ChartPanel>
        </div>

        <WaveNotice
          title="Broadcast history & scheduling"
          points={[
            "Every sent broadcast with its audience, count and time",
            "Schedule a message for a future moment",
            "Template gallery: maintenance, launch, policy changes",
            "Email channel alongside the in-app inbox",
          ]}
        >
          Sending works today; what is missing is the record of what was
          sent. The history endpoint is part of the notifications
          service wave.
        </WaveNotice>
      </AdminSection>
    </AdminGate>
  );
}

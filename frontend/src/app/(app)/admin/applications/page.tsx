"use client";

import { useState } from "react";
import { PageContainer, PageHeader } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";
import { Badge, EmptyState, ErrorState, Skeleton, Spinner } from "@/components/ui/primitives";
import { ConfirmAction } from "@/features/teaching/confirm";
import { AdminGate } from "@/features/admin/admin-gate";
import { useAdminApplications } from "@/features/applications/queries";
import { useReviewApplication } from "@/features/applications/mutations";
import { toApiError } from "@/lib/api-client";
import { cn, timeAgo } from "@/lib/utils";
import type { ApplicationStatus } from "@/types/application";

const TABS: Array<{ key: ApplicationStatus | "all"; label: string; hint: string }> = [
  {
    key: "pending",
    label: "Pending",
    hint: "Waiting on you. Approving promotes the applicant's account to teacher in the same action.",
  },
  { key: "approved", label: "Approved", hint: "Applications that became instructors." },
  { key: "rejected", label: "Rejected", hint: "Kept on the record; these applicants can re-apply." },
  { key: "all", label: "All", hint: "Every application ever submitted, pending first." },
];

const STATUS_TONE: Record<ApplicationStatus, "attention" | "positive" | "negative"> = {
  pending: "attention",
  approved: "positive",
  rejected: "negative",
};

/**
 * Instructor application queue. Pending rows carry the full dossier and
 * the two decisions; decided rows collapse to a read-only record with the
 * reviewer's note.
 */
export default function AdminApplicationsPage() {
  const [status, setStatus] = useState<ApplicationStatus | "all">("pending");
  const query = useAdminApplications(status);
  const review = useReviewApplication();
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<number, string>>({});

  const activeHint = TABS.find((tab) => tab.key === status)?.hint ?? "";
  const noteFor = (id: number) => notes[id]?.trim() || undefined;

  return (
    <PageContainer>
      <AdminGate>
        <PageHeader
          eyebrow="Admin"
          title="Instructor applications"
          description="Students apply to teach. Approval promotes the account to teacher and notifies them in-app."
        />

        {/* Status tabs */}
        <div
          className="mt-6 flex w-fit flex-wrap gap-1 rounded-(--radius-control) border border-line bg-surface p-1"
          role="group"
          aria-label="Application status"
        >
          {TABS.map((tab) => {
            const active = tab.key === status;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setStatus(tab.key);
                  setExpandedId(null);
                }}
                className={cn(
                  "h-8 rounded-(--radius-control) px-3.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-pine text-paper"
                    : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-muted">{activeHint}</p>

        {/* Queue */}
        {query.isLoading ? (
          <div className="mt-6 flex flex-col gap-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : query.isError || !query.data ? (
          <div className="mt-6">
            <ErrorState
              title={
                toApiError(query.error).status === 403 ? "Admins only" : "Applications unavailable"
              }
              description={toApiError(query.error).message}
              action={
                <button
                  type="button"
                  onClick={() => query.refetch()}
                  className="link-underline text-sm text-pine"
                >
                  Try again
                </button>
              }
            />
          </div>
        ) : query.data.items.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon="inbox"
              title={status === "all" ? "No applications yet" : `No ${status} applications`}
              description="Applications arrive from the public /teach page the moment a student submits one."
            />
          </div>
        ) : (
          <ul className="mt-6 overflow-hidden rounded-card border border-line bg-surface">
            {query.data.items.map((application, index) => {
              const expanded = expandedId === application.id;
              const pending = application.status === "pending";

              return (
                <li
                  key={application.id}
                  className={cn("px-4 py-4 sm:px-5", index > 0 && "border-t border-line")}
                >
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
                    <span className="font-mono text-[11px] text-ink-muted">#{application.id}</span>

                    <span className="min-w-0 flex-1 basis-60">
                      <span className="block truncate text-sm font-medium text-ink">
                        {application.headline}
                      </span>
                      <span className="block truncate text-[13px] text-ink-muted">
                        {application.applicant
                          ? `${application.applicant.name} · ${application.applicant.email}`
                          : "Unknown applicant"}
                      </span>
                    </span>

                    <Badge tone={STATUS_TONE[application.status]}>{application.status}</Badge>

                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                      {timeAgo(application.createdAt)}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        iconStart={expanded ? "chevron-down" : "chevron-right"}
                        aria-expanded={expanded}
                        onClick={() =>
                          setExpandedId((current) => (current === application.id ? null : application.id))
                        }
                      >
                        {expanded ? "Hide" : "Review"}
                      </Button>
                    </span>
                  </div>

                  {/* Dossier + decisions */}
                  {expanded ? (
                    <div className="mt-3.5 grid gap-4 rounded-(--radius-control) bg-surface-muted/70 px-4 py-4 lg:grid-cols-2">
                      <div className="flex flex-col gap-3.5">
                        <div>
                          <p className="label">Expertise</p>
                          <p className="mt-1 text-sm leading-6 text-ink">{application.expertise}</p>
                        </div>
                        <div>
                          <p className="label">Qualifications</p>
                          <p className="mt-1 whitespace-pre-line text-sm leading-6 text-ink">
                            {application.qualifications}
                          </p>
                        </div>
                        {application.note ? (
                          <div>
                            <p className="label">Applicant note</p>
                            <p className="mt-1 whitespace-pre-line text-sm leading-6 text-ink">
                              {application.note}
                            </p>
                          </div>
                        ) : null}
                      </div>

                      <div className="flex flex-col gap-3">
                        {!pending ? (
                          <div className="rounded-(--radius-control) border border-line bg-surface px-4 py-3.5">
                            <p className="label">Decision</p>
                            <p className="mt-1 text-sm leading-6 text-ink">
                              {application.status === "approved"
                                ? "Approved and promoted to teacher"
                                : "Rejected"}
                              {application.reviewer ? ` by ${application.reviewer.name}` : ""}
                              {application.reviewedAt
                                ? ` · ${timeAgo(application.reviewedAt)}`
                                : ""}
                            </p>
                            {application.reviewNote ? (
                              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-ink-muted">
                                {application.reviewNote}
                              </p>
                            ) : null}
                          </div>
                        ) : (
                          <>
                            <Textarea
                              label="Reviewer note (optional)"
                              rows={3}
                              value={notes[application.id] ?? ""}
                              placeholder="Sent to the applicant on rejection; kept on the record either way."
                              onChange={(event) =>
                                setNotes((prev) => ({
                                  ...prev,
                                  [application.id]: event.target.value,
                                }))
                              }
                            />
                            <div className="flex flex-wrap gap-2">
                              <Button
                                size="sm"
                                iconStart="check"
                                loading={review.approve.isPending}
                                onClick={() =>
                                  review.approve.mutate(
                                    { id: application.id, reviewNote: noteFor(application.id) },
                                    { onSuccess: () => setExpandedId(null) }
                                  )
                                }
                              >
                                Approve
                              </Button>
                              <ConfirmAction
                                label="Reject"
                                confirmLabel="Confirm reject"
                                icon="close"
                                onConfirm={() =>
                                  review.reject
                                    .mutateAsync({
                                      id: application.id,
                                      reviewNote: noteFor(application.id),
                                    })
                                    .then(() => setExpandedId(null))
                                }
                              />
                              {review.approve.isPending || review.reject.isPending ? (
                                <span className="flex items-center gap-2 pl-1 text-[13px] text-ink-muted">
                                  <Spinner size={14} />
                                  Saving
                                </span>
                              ) : null}
                            </div>
                            <p className="text-[13px] leading-5 text-ink-muted">
                              Approve promotes this account to teacher immediately.
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </AdminGate>
    </PageContainer>
  );
}

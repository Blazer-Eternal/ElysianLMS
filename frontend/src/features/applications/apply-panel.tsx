"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/features/auth/auth-provider";
import { useMyApplications } from "@/features/applications/queries";
import { useSubmitApplication } from "@/features/applications/mutations";
import { Button, ButtonBlock, ButtonLink } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";
import { Badge, FormAlert } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/primitives";
import { toApiError } from "@/lib/api-client";
import { timeAgo } from "@/lib/utils";

const applySchema = z.object({
  headline: z
    .string()
    .trim()
    .min(3, "Add a short headline (at least 3 characters)")
    .max(120, "Keep the headline under 120 characters"),
  expertise: z
    .string()
    .trim()
    .min(3, "List your areas of expertise")
    .max(255, "Keep expertise under 255 characters"),
  qualifications: z
    .string()
    .trim()
    .min(20, "Describe your qualifications in at least 20 characters")
    .max(4000, "Keep this under 4000 characters"),
  note: z.string().trim().max(1000, "Keep the note under 1000 characters").optional(),
});

type ApplyForm = z.infer<typeof applySchema>;

const STATUS_COPY: Record<string, { title: string; body: string; tone: "attention" | "positive" | "negative" }> = {
  pending: {
    title: "Your application is under review",
    body: "An admin reads every application by hand. You will get an in-app notification the moment it is decided.",
    tone: "attention",
  },
  approved: {
    title: "You are an instructor",
    body: "Your application was approved. Open the workspace to create your first course.",
    tone: "positive",
  },
  rejected: {
    title: "Not this time",
    body: "Your last application was not approved. Read the note below, strengthen your qualifications, and apply again.",
    tone: "negative",
  },
};

/**
 * The application experience on /teach, branched by identity:
 *   guest      -> sign in / create account (an application needs an account)
 *   staff      -> you already teach; go to the workspace
 *   student    -> status card when one exists, otherwise the form
 */
export function ApplyPanel() {
  const { user, status } = useAuth();
  const applications = useMyApplications();
  const submit = useSubmitApplication();
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ApplyForm>({
    resolver: zodResolver(applySchema),
    defaultValues: { headline: "", expertise: "", qualifications: "", note: "" },
  });

  /* ------------------------------ guests ------------------------------ */
  if (status === "loading") {
    return (
      <div className="flex h-56 items-center justify-center">
        <Spinner label="Checking your session" />
      </div>
    );
  }

  if (status !== "authenticated" || !user) {
    return (
      <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold text-ink">Apply with an account</h2>
        <p className="mt-2.5 text-[15px] leading-7 text-ink-muted">
          Applications are tied to your Elysian account so we can review your
          record and notify you of the decision. Students sign in first, then
          apply from this page.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href="/login?next=%2Fteach" iconEnd="arrow-right">
            Sign in to apply
          </ButtonLink>
          <ButtonLink href="/register?next=%2Fteach" variant="secondary">
            Create an account
          </ButtonLink>
        </div>
      </div>
    );
  }

  /* --------------------------- already staff -------------------------- */
  if (user.role !== "student") {
    return (
      <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
        <Badge tone="positive">Instructor</Badge>
        <h2 className="mt-3 font-display text-xl font-semibold text-ink">
          You already teach on Elysian
        </h2>
        <p className="mt-2.5 text-[15px] leading-7 text-ink-muted">
          {user.role === "admin"
            ? "Administrators author and approve courses directly."
            : "Your account can create and publish courses from the teaching workspace."}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href="/teaching" iconEnd="arrow-right">
            Open the workspace
          </ButtonLink>
          <ButtonLink href="/dashboard" variant="secondary">
            Go to dashboard
          </ButtonLink>
        </div>
      </div>
    );
  }

  /* ------------------------- student: status card --------------------- */
  const mine = applications.data?.items ?? [];
  const open = mine.find((row) => row.status === "pending");
  const latest = mine[0];
  const decided = !open && latest && latest.status !== "pending";

  if (submitted || open || (decided && latest.status === "approved")) {
    const kind = open ? "pending" : latest?.status ?? "pending";
    const copy = STATUS_COPY[kind] ?? STATUS_COPY.pending;
    const record = open ?? latest;

    return (
      <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <Badge tone={copy.tone}>{kind}</Badge>
          {record ? (
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              applied {timeAgo(record.createdAt)}
            </span>
          ) : null}
        </div>
        <h2 className="mt-3 font-display text-xl font-semibold text-ink">{copy.title}</h2>
        <p className="mt-2.5 text-[15px] leading-7 text-ink-muted">{copy.body}</p>

        {record?.reviewNote && kind === "rejected" ? (
          <div className="mt-4 rounded-(--radius-control) border border-line bg-surface-muted px-4 py-3">
            <p className="label">Reviewer note</p>
            <p className="mt-1.5 text-sm leading-6 text-ink">{record.reviewNote}</p>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-3">
          {kind === "approved" ? (
            <ButtonLink href="/teaching" iconEnd="arrow-right">
              Start teaching
            </ButtonLink>
          ) : (
            <ButtonLink href="/dashboard" iconEnd="arrow-right">
              Back to dashboard
            </ButtonLink>
          )}
          {kind === "rejected" ? (
            <Button
              variant="secondary"
              onClick={() => {
                setSubmitted(false);
                reset();
              }}
            >
              Apply again
            </Button>
          ) : null}
        </div>
      </div>
    );
  }

  /* ----------------------- student: rejected, re-apply ---------------- */
  const rejection = decided && latest?.status === "rejected" ? latest : null;

  /* --------------------------- student: form -------------------------- */
  const onSubmit = handleSubmit((values) => {
    submit.mutate(
      {
        headline: values.headline,
        expertise: values.expertise,
        qualifications: values.qualifications,
        note: values.note?.trim() ? values.note : undefined,
      },
      {
        onSuccess: () => setSubmitted(true),
        onError: (error) => {
          // Surface the service's 409s (already applied / not a student)
          // above the form instead of only in a toast.
          const apiError = toApiError(error);
          if (apiError.status === 409) setSubmitted(false);
        },
      }
    );
  });

  const alert =
    submit.error && toApiError(submit.error).status !== 409
      ? toApiError(submit.error).message
      : submit.error
        ? toApiError(submit.error).message
        : "";

  return (
    <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
      <h2 className="font-display text-xl font-semibold text-ink">Apply to teach</h2>
      <p className="mt-2.5 text-[15px] leading-7 text-ink-muted">
        Tell us what you have taught before and what you want to teach here.
        Every application is read by an admin.
      </p>

      {rejection?.reviewNote ? (
        <div className="mt-4 rounded-(--radius-control) border border-clay/35 bg-clay-soft px-4 py-3">
          <p className="label text-clay">Last reviewer note</p>
          <p className="mt-1.5 text-sm leading-6 text-ink">{rejection.reviewNote}</p>
        </div>
      ) : null}

      <form onSubmit={onSubmit} noValidate className="mt-5 flex flex-col gap-1">
        <FormAlert message={alert} />

        <Input
          label="Headline"
          required
          placeholder="e.g. Backend engineer teaching Node.js"
          error={errors.headline?.message}
          {...register("headline")}
        />

        <Input
          label="Areas of expertise"
          required
          placeholder="e.g. Node.js, PostgreSQL, system design"
          hint="Comma-separated. This is what students will see on your profile."
          error={errors.expertise?.message}
          {...register("expertise")}
        />

        <Textarea
          label="Qualifications"
          required
          rows={5}
          placeholder="Degrees, certifications, years of experience, notable projects, prior teaching."
          error={errors.qualifications?.message}
          {...register("qualifications")}
        />

        <Textarea
          label="Anything else? (optional)"
          rows={3}
          placeholder="Links to past courses, a portfolio, or why you want to teach here."
          error={errors.note?.message}
          {...register("note")}
        />

        <div className="mt-2">
          <ButtonBlock type="submit" loading={submit.isPending} iconStart="send">
            {submit.isPending ? "Submitting" : "Submit application"}
          </ButtonBlock>
        </div>
      </form>

      <p className="mt-4 flex items-start gap-2 text-[13px] leading-5 text-ink-muted">
        <Icon name="lock" size={14} className="mt-0.5 flex-none" />
        One application at a time. If it is rejected you can apply again with
        stronger details.
      </p>

      <p className="mt-4 border-t border-line pt-4 text-[13px] leading-5 text-ink-muted">
        Prefer to learn first?{" "}
        <Link href="/courses" className="link-underline text-pine hover:text-pine-deep">
          Browse the catalog
        </Link>
        .
      </p>
    </div>
  );
}

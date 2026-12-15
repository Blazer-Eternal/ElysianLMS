"use client";

import Link from "next/link";
import { useVerifyCertificate } from "@/features/certificates/queries";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/primitives";
import { ApiError } from "@/types/api";
import { formatDate } from "@/lib/utils";

/**
 * Public certificate lookup. Renders the verification result, an explicit
 * "not found" state for unknown codes, and a retry path for transport
 * failures — a failed lookup must never look like a valid certificate.
 */
export function VerifyPanel({ code }: { code: string }) {
  const query = useVerifyCertificate(code);

  if (query.isLoading) {
    return (
      <div className="rounded-card border border-line bg-surface p-8">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="mt-4 h-8 w-2/3" />
        <Skeleton className="mt-4 h-4 w-1/2" />
        <Skeleton className="mt-2 h-4 w-1/3" />
      </div>
    );
  }

  if (query.isError) {
    const notFound =
      query.error instanceof ApiError && query.error.status === 404;

    if (notFound) {
      return (
        <EmptyState
          icon="search"
          title="Certificate not found"
          description={`No certificate matches the code “${code}”. Check for typos — codes look like ELY-XXXX-XXXX-XXXX.`}
          action={
            <ButtonLink href="/certificates" variant="secondary" size="sm" iconEnd="arrow-right">
              My certificates
            </ButtonLink>
          }
        />
      );
    }

    return (
      <ErrorState
        title="Verification unavailable"
        description={
          query.error instanceof ApiError
            ? query.error.message
            : "Something went wrong while checking this certificate."
        }
        action={
          <ButtonLink href={`/verify/${code}`} variant="secondary" size="sm" iconStart="refresh">
            Try again
          </ButtonLink>
        }
      />
    );
  }

  const certificate = query.data;
  if (!certificate) return null;

  return (
    <article className="overflow-hidden rounded-card border border-line bg-surface">
      <div className="flex items-center gap-3 border-b border-line px-6 py-4 sm:px-8">
        <span
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine"
        >
          <Icon name="trophy" size={17} />
        </span>
        <div className="min-w-0">
          <p className="label">Certificate of completion</p>
          <p className="mt-0.5 text-[13px] text-ink-muted">Verified on Elysian</p>
        </div>
        <span className="ml-auto hidden items-center gap-1.5 rounded-full bg-pine-soft px-3 py-1 text-[12px] font-medium text-pine sm:flex">
          <Icon name="check" size={13} />
          Valid
        </span>
      </div>

      <div className="flex flex-col gap-6 px-6 py-8 sm:px-8">
        <div>
          <p className="label">Awarded to</p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink">
            {certificate.studentName}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="label">Course</p>
            <p className="mt-1.5 text-[15px] text-ink">{certificate.courseTitle}</p>
          </div>
          <div>
            <p className="label">Instructor</p>
            <p className="mt-1.5 text-[15px] text-ink">{certificate.instructorName}</p>
          </div>
          <div>
            <p className="label">Issued</p>
            <p className="mt-1.5 text-[15px] text-ink">{formatDate(certificate.issuedAt)}</p>
          </div>
          <div>
            <p className="label">Code</p>
            <p className="mt-1.5 font-mono text-[13px] tracking-[0.08em] text-ink-muted">
              {certificate.code}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-line pt-5">
          <ButtonLink href={`/courses/${certificate.courseId}`} variant="secondary" size="sm" iconEnd="arrow-right">
            View course
          </ButtonLink>
          <Link
            href="/verify"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] text-ink-muted transition-colors hover:text-ink"
          >
            Verify another code
          </Link>
        </div>
      </div>
    </article>
  );
}

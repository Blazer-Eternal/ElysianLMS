"use client";

import Link from "next/link";
import { useMyCertificates } from "@/features/certificates/queries";
import { PageHeader } from "@/components/layout/page";
import { Button, ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

/**
 * My certificates: every issued certificate with its public verification
 * code and a copyable verification link.
 */
export default function CertificatesPage() {
  const query = useMyCertificates();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Learn"
        title="Certificates"
        description="Earned by finishing every lesson in an enrolled course. Each one carries a public verification code."
        actions={
          <ButtonLink href="/my-learning" variant="secondary" iconEnd="arrow-right">
            My learning
          </ButtonLink>
        }
      />

      {query.isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="rounded-card border border-line bg-surface p-5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-3 h-6 w-3/4" />
              <Skeleton className="mt-4 h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState
          title="Certificates unavailable"
          description="Your certificates could not be loaded right now."
          action={
            <Button variant="secondary" size="sm" iconStart="refresh" onClick={() => query.refetch()}>
              Try again
            </Button>
          }
        />
      ) : (query.data ?? []).length === 0 ? (
        <EmptyState
          icon="trophy"
          title="No certificates yet"
          description="Finish every lesson in a course you are enrolled in and your certificate is issued automatically."
          action={
            <ButtonLink href="/my-learning" variant="secondary" size="sm" iconEnd="arrow-right">
              Open my learning
            </ButtonLink>
          }
        />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2">
          {query.data!.map((certificate) => (
            <li
              key={certificate.id}
              className="flex flex-col rounded-card border border-line bg-surface"
            >
              <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
                <div className="min-w-0">
                  <p className="label">Certificate of completion</p>
                  <p className="mt-1.5 truncate font-display text-lg font-semibold text-ink">
                    {certificate.courseTitle}
                  </p>
                </div>
                <span
                  aria-hidden
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine"
                >
                  <Icon name="trophy" size={17} />
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-3 px-5 py-4">
                <p className="font-mono text-[12px] tracking-[0.08em] text-ink-muted">
                  {certificate.code}
                </p>
                <p className="text-[13px] text-ink-muted">
                  Issued {formatDate(certificate.issuedAt)}
                </p>

                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <ButtonLink
                    href={`/verify/${certificate.code}`}
                    variant="secondary"
                    size="sm"
                    iconEnd="external"
                  >
                    View certificate
                  </ButtonLink>
                  <CopyLinkButton code={certificate.code} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CopyLinkButton({ code }: { code: string }) {
  return (
    <Button
      variant="quiet"
      size="sm"
      iconStart="link"
      onClick={async () => {
        const url = `${window.location.origin}/verify/${code}`;
        try {
          await navigator.clipboard.writeText(url);
        } catch {
          // Clipboard blocked: fall back to selecting nothing rather than
          // failing silently with no feedback.
          window.prompt("Copy this verification link:", url);
        }
      }}
    >
      Copy link
    </Button>
  );
}

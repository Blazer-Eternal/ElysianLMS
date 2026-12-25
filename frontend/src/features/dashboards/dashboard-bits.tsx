"use client";

import { ApiError } from "@/types/api";
import { Button } from "@/components/ui/button";
import { ErrorState, Skeleton } from "@/components/ui/primitives";

/** Query-in-flight skeleton shaped roughly like the real dashboard. */
export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-9 w-72" />
      </div>
      <Skeleton className="h-24 w-full" />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    </div>
  );
}

/** Shared failure panel with an explicit retry. */
export function DashboardError({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  const message =
    error instanceof ApiError
      ? error.status === 403
        ? "You do not have access to this dashboard."
        : error.message
      : "Something went wrong while loading this dashboard.";

  return (
    <ErrorState
      title="Dashboard unavailable"
      description={message}
      action={
        <Button variant="secondary" size="sm" iconStart="refresh" onClick={onRetry}>
          Try again
        </Button>
      }
    />
  );
}

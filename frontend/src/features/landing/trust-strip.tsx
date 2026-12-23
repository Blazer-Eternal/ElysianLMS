"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Skeleton } from "@/components/ui/primitives";
import type { ApiEnvelope } from "@/types/api";
import type { PublicInstructor } from "@/types/marketing";

/**
 * Trust strip in the position the reference gives to partner logos:
 * instead of invented logos, it lists the platform's real instructors
 * with their published course and student counts. Omits itself when the
 * endpoint is unavailable.
 */
export function TrustStrip() {
  const query = useQuery({
    queryKey: ["public", "instructors"],
    queryFn: async () => {
      const response = await apiClient.get<ApiEnvelope<PublicInstructor[]>>(
        "/public/instructors"
      );
      return response.data.data ?? [];
    },
    staleTime: 5 * 60_000,
    retry: 1,
  });

  if (query.isError) return null;

  const instructors = (query.data ?? []).slice(0, 5);
  if (!query.isLoading && instructors.length === 0) return null;

  return (
    <section aria-label="Instructors" className="border-b border-line">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-10">
        <p className="text-center font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
          Taught by practicing instructors
        </p>
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
          {query.isLoading
            ? Array.from({ length: 5 }).map((_, index) => (
                <li key={index}>
                  <Skeleton className="h-5 w-32" />
                </li>
              ))
            : instructors.map((instructor) => (
                <li key={instructor.id} className="text-center">
                  <p className="font-display text-[15px] font-semibold text-ink">
                    {instructor.name}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-ink-muted">
                    {instructor.courses} course{instructor.courses === 1 ? "" : "s"} ·{" "}
                    {instructor.students} student
                    {instructor.students === 1 ? "" : "s"}
                  </p>
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Thumb } from "@/components/ui/thumb";
import { Stars } from "@/components/ui/stars";
import { Skeleton } from "@/components/ui/primitives";
import type { ApiEnvelope } from "@/types/api";
import type { PublicInstructor } from "@/types/marketing";

/** Instructor profiles with real teaching numbers from the platform. */
export function InstructorSection() {
  const query = useQuery({
    queryKey: ["public", "instructors"],
    queryFn: async () => {
      const response = await apiClient.get<ApiEnvelope<PublicInstructor[]>>("/public/instructors");
      return response.data.data ?? [];
    },
    staleTime: 5 * 60_000,
    retry: 1,
  });

  if (query.isError || (query.data && query.data.length === 0 && !query.isLoading)) return null;

  return (
    <section id="instructors" className="border-b border-line">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="max-w-2xl pb-8">
          <p className="label pb-4">Instructors</p>
          <h2 className="font-display text-[2rem] leading-tight font-semibold text-ink sm:text-[2.5rem]">
            Taught by people who do the work.
          </h2>
          <p className="mt-4 text-[15px] leading-7 text-ink-muted">
            Instructors publish under their own name, answer questions in
            their courses, and are measured by what their students finish.
          </p>
        </div>

        {query.isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="rounded-card border border-line bg-surface p-5">
                <div className="flex items-center gap-4">
                  <Skeleton className="size-14 rounded-lg" />
                  <div className="flex-1">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="mt-2 h-3.5 w-40" />
                  </div>
                </div>
                <Skeleton className="mt-5 h-14 w-full" />
              </div>
            ))}
          </div>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {query.data!.map((instructor) => (
              <li
                key={instructor.id}
                className="flex flex-col rounded-card border border-line bg-surface p-5"
              >
                <div className="flex items-center gap-4">
                  <Thumb url={instructor.avatarUrl} title={instructor.name} />
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg font-semibold text-ink">
                      {instructor.name}
                    </p>
                    <p className="truncate text-[13px] text-ink-muted">
                      {instructor.headline ?? "Instructor on Elysian"}
                    </p>
                  </div>
                </div>

                {instructor.bio ? (
                  <p className="mt-4 line-clamp-3 flex-1 text-sm leading-6 text-ink-muted">
                    {instructor.bio}
                  </p>
                ) : (
                  <div className="flex-1" />
                )}

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                  <span className="tabular-nums">{instructor.courses} courses</span>
                  <span className="tabular-nums">{instructor.students} students</span>
                  {instructor.rating > 0 ? (
                    <span className="flex items-center gap-1.5">
                      <Stars value={instructor.rating} size={12} />
                      <span className="tabular-nums">{instructor.rating.toFixed(1)}</span>
                    </span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

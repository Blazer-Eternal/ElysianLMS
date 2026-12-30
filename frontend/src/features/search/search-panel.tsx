"use client";

import { useEffect, useDeferredValue, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Thumb } from "@/components/ui/thumb";
import { Icon } from "@/components/ui/icon";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/primitives";
import { formatPrice } from "@/lib/utils";
import type { ApiEnvelope } from "@/types/api";
import type { SearchResults } from "@/types/learning";

/**
 * Global search across published courses, instructors and subjects.
 * The input is URL state (?q=) so results are shareable; typing is
 * deferred so the request only fires when React is idle.
 */
export function SearchPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initial = searchParams.get("q") ?? "";

  const [term, setTerm] = useState(initial);
  const deferred = useDeferredValue(term);
  const query = deferred.trim();

  // Keep the URL in step with the (deferred) input without stacking
  // history entries for every keystroke.
  useEffect(() => {
    const current = searchParams.get("q") ?? "";
    if (deferred === current) return;
    const params = new URLSearchParams(searchParams.toString());
    if (deferred) params.set("q", deferred);
    else params.delete("q");
    router.replace(`/search${params.toString() ? `?${params}` : ""}`, { scroll: false });
  }, [deferred, searchParams, router]);

  const results = useQuery({
    queryKey: ["search", query],
    queryFn: async () => {
      const response = await apiClient.get<ApiEnvelope<SearchResults>>("/search", {
        params: { q: query, limit: 8 },
      });
      return response.data.data ?? { courses: [], instructors: [], categories: [] };
    },
    enabled: query.length > 0,
    retry: false,
    placeholderData: (previous) => previous,
  });

  const data = results.data;
  const totalHits = data ? data.courses.length + data.instructors.length + data.categories.length : 0;

  return (
    <>
      {/* Search field band */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
          <p className="label pb-3">Search</p>
          <h1 className="font-display text-[clamp(1.9rem,3.6vw,2.75rem)] leading-tight font-semibold text-ink">
            Find anything on Elysian.
          </h1>

          <div className="relative mt-6 max-w-2xl">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex w-12 items-center justify-center text-ink-muted">
              <Icon name="search" size={18} />
            </span>
            <input
              type="search"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Courses, instructors, subjects…"
              aria-label="Search"
              autoFocus
              className="h-13 w-full rounded-(--radius-control) border border-line bg-paper pl-12 pr-4 text-[15px] text-ink placeholder:text-ink-muted/70 transition-colors hover:border-line-strong focus:border-pine focus:outline-none"
            />
          </div>

          <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
            {query
              ? results.isFetching
                ? "Searching…"
                : `${totalHits} result${totalHits === 1 ? "" : "s"} for “${query}”`
              : "Type to search published courses, instructors and subjects"}
          </p>
        </div>
      </section>

      {/* Results */}
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        {query.length === 0 ? (
          <EmptyState
            icon="search"
            title="Start typing to search"
            description='Try “design”, an instructor’s name, or a subject like “programming”.'
          />
        ) : results.isError ? (
          <ErrorState
            title="Search unavailable"
            description="The server did not answer. Check your connection and try again."
            action={
              <button
                type="button"
                onClick={() => results.refetch()}
                className="mt-1 text-sm font-medium text-clay underline underline-offset-4"
              >
                Try again
              </button>
            }
          />
        ) : results.isLoading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 rounded-card border border-line bg-surface p-4">
                <Skeleton className="size-12 rounded-lg" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="mt-2 h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : totalHits === 0 ? (
          <EmptyState
            icon="search"
            title={`Nothing matched “${query}”`}
            description="Check the spelling, try a shorter word, or browse the catalog by subject."
            action={
              <Link
                href="/courses"
                className="mt-1 text-sm font-medium text-pine underline underline-offset-4"
              >
                Browse the catalog
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-10">
            {/* Courses */}
            {data!.courses.length > 0 ? (
              <section aria-label="Course results">
                <p className="label pb-4">Courses</p>
                <ul className="flex flex-col">
                  {data!.courses.map((course) => (
                    <li key={course.id} className="border-t border-line">
                      <Link
                        href={`/courses/${course.id}`}
                        className="group flex items-center gap-4 py-4"
                      >
                        <Thumb
                          url={course.thumbnailUrl}
                          title={course.title}
                          category={course.categoryName}
                          size="sm"
                          className="size-12"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-ink group-hover:text-pine">
                            {course.title}
                          </span>
                          <span className="mt-0.5 block truncate text-[13px] text-ink-muted">
                            {course.teacherName}
                            {course.categoryName ? ` · ${course.categoryName}` : ""}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                          {course.price === 0 ? "Free" : formatPrice(course.price)}
                        </span>
                        <Icon
                          name="chevron-right"
                          size={16}
                          className="text-ink-muted transition-colors group-hover:text-pine"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* Instructors */}
            {data!.instructors.length > 0 ? (
              <section aria-label="Instructor results">
                <p className="label pb-4">Instructors</p>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {data!.instructors.map((instructor) => (
                    <li
                      key={instructor.id}
                      className="flex items-center gap-3 rounded-card border border-line bg-surface px-4 py-3"
                    >
                      <Thumb url={null} title={instructor.name} size="sm" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-ink">
                          {instructor.name}
                        </span>
                        <span className="block font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                          {instructor.courseCount} published{" "}
                          {instructor.courseCount === 1 ? "course" : "courses"}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* Subjects */}
            {data!.categories.length > 0 ? (
              <section aria-label="Subject results">
                <p className="label pb-4">Subjects</p>
                <ul className="flex flex-wrap gap-2.5">
                  {data!.categories.map((category) => (
                    <li key={category.id}>
                      <Link
                        href={`/courses?category=${category.id}`}
                        className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink transition-colors hover:border-line-strong hover:bg-surface-muted"
                      >
                        <Icon name="layers" size={14} className="text-pine" />
                        {category.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        )}
      </div>
    </>
  );
}

"use client";

import { useCatalog } from "@/features/catalog/queries";
import { CourseCard } from "@/features/catalog/course-card";
import { AuthCtaLink } from "@/components/auth/auth-cta";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/primitives";

/**
 * Six newest published courses, fetched live from the catalog endpoint.
 * Renders its own section so a failed request removes the whole block
 * instead of leaving an empty headline behind.
 */
export function FeaturedCourses() {
  const query = useCatalog({ page: 1, category: null });
  const courses = query.data?.courses.slice(0, 6) ?? [];

  if (query.isError) return null;

  return (
    <section id="featured" className="border-b border-line">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-8">
          <div>
            <p className="label pb-4">Featured courses</p>
            <h2 className="max-w-xl font-display text-[2rem] leading-tight font-semibold text-ink sm:text-[2.5rem]">
              Start with what&apos;s open now.
            </h2>
          </div>
          <ButtonLink href="/courses" variant="secondary" iconEnd="arrow-right">
            Browse the catalog
          </ButtonLink>
        </div>

        {query.isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-card border border-line bg-surface"
              >
                <Skeleton className="h-36 w-full rounded-none" />
                <div className="flex flex-col gap-3 p-5">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-5 w-4/5" />
                  <Skeleton className="h-14 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : courses.length === 0 ? (
          <EmptyState
            icon="book"
            title="The catalog is filling up"
            description="No courses have been published yet. Create an account and you will be first to see new releases."
            action={
              <AuthCtaLink variant="secondary" size="sm" authLabel="Open your dashboard">
                Create an account
              </AuthCtaLink>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

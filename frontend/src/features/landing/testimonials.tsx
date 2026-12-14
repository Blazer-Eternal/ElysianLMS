"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Stars } from "@/components/ui/stars";
import { Skeleton } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";
import type { ApiEnvelope } from "@/types/api";
import type { Testimonial } from "@/types/marketing";

/**
 * Verified reviews only: the backend returns comments from enrolled
 * students on published courses, so nothing here is decorative.
 */
export function TestimonialSection() {
  const query = useQuery({
    queryKey: ["public", "testimonials"],
    queryFn: async () => {
      const response = await apiClient.get<ApiEnvelope<Testimonial[]>>("/public/testimonials");
      return response.data.data ?? [];
    },
    staleTime: 5 * 60_000,
    retry: 1,
  });

  if (query.isError || (query.data && query.data.length === 0 && !query.isLoading)) return null;

  return (
    <section id="testimonials" className="border-b border-line">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="max-w-2xl pb-8">
          <p className="label pb-4">Student reviews</p>
          <h2 className="font-display text-[2rem] leading-tight font-semibold text-ink sm:text-[2.5rem]">
            Written by people who finished.
          </h2>
          <p className="mt-4 text-[15px] leading-7 text-ink-muted">
            Reviews are tied to real enrolments — one per student, per course —
            so an average on a course page means something.
          </p>
        </div>

        {query.isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="rule-top">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-4 h-20 w-full" />
                <Skeleton className="mt-4 h-4 w-40" />
              </div>
            ))}
          </div>
        ) : (
          <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {query.data!.map((item) => (
              <li key={item.id} className="rule-top">
                <div className="flex items-center justify-between gap-3">
                  <Stars value={item.rating} />
                  <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                    {formatDate(item.createdAt)}
                  </span>
                </div>

                <blockquote className="mt-4 text-[15px] leading-7 text-ink">
                  &ldquo;{item.comment}&rdquo;
                </blockquote>

                <div className="mt-4 border-t border-line pt-3.5">
                  <span className="block text-sm font-semibold text-ink">
                    {item.studentName}
                  </span>
                  <Link
                    href={`/courses/${item.courseId}`}
                    className="link-underline mt-0.5 inline-block text-[13px] text-ink-muted hover:text-ink"
                  >
                    {item.courseTitle}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

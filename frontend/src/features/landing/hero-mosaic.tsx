"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/primitives";
import { Stars } from "@/components/ui/stars";
import { formatPrice } from "@/lib/utils";
import type { ApiEnvelope } from "@/types/api";
import type { PlatformStats, Testimonial } from "@/types/marketing";
import type { Course } from "@/types/course";

/**
 * Hero mosaic: three tiles assembled from live endpoints instead of
 * screenshots. Tile one is the newest published course, tile two a real
 * verified review, tile three the platform's own counters. If any call
 * fails the tile collapses to a skeleton rather than showing invented
 * numbers; the hero copy never depends on this component.
 */
export function HeroMosaic() {
  const catalog = useQuery({
    queryKey: ["catalog", "courses", "hero-first"],
    queryFn: async () => {
      const response = await apiClient.get<ApiEnvelope<Course[]> & { pagination: unknown }>(
        "/course",
        { params: { page: 1, limit: 12 } }
      );
      return response.data.data?.[0] ?? null;
    },
    staleTime: 60_000,
    retry: 1,
  });

  const testimonial = useQuery({
    queryKey: ["public", "testimonials", "first"],
    queryFn: async () => {
      const response = await apiClient.get<ApiEnvelope<Testimonial[]>>(
        "/public/testimonials"
      );
      return response.data.data?.[0] ?? null;
    },
    staleTime: 5 * 60_000,
    retry: 1,
  });

  const stats = useQuery({
    queryKey: ["public", "stats"],
    queryFn: async () => {
      const response = await apiClient.get<ApiEnvelope<PlatformStats>>(
        "/public/stats"
      );
      return response.data.data ?? null;
    },
    staleTime: 60_000,
    retry: 1,
  });

  const course = catalog.data;
  const review = testimonial.data;
  const platformStats = stats.data;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:pl-6">
      {/* Newest published course */}
      <div className="rounded-card border border-line bg-surface shadow-[0_1px_0_rgba(27,27,23,0.04)]">
        {course ? (
          <Link href={`/courses/${course.id}`} className="group block p-5">
            <p className="label">
              {course.category?.name ?? "Course"}
              {course.price === 0 ? " · Free" : ""}
            </p>
            <p className="mt-2 font-display text-lg leading-snug font-semibold text-ink">
              <span className="link-underline">{course.title}</span>
            </p>
            <p className="mt-1.5 text-[13px] text-ink-muted">
              {course.teacher?.name ?? "Instructor"}
              {course.price > 0 ? ` · ${formatPrice(course.price)}` : ""}
            </p>
            <p className="mt-4 flex items-center justify-between border-t border-line pt-3.5 text-[13px] text-ink-muted">
              <span className="flex items-center gap-2">
                <Icon name="book" size={14} className="text-pine" />
                Open the course
              </span>
              <span className="font-mono text-[11px] uppercase tracking-widest text-pine transition-colors group-hover:text-pine-deep">
                View
              </span>
            </p>
          </Link>
        ) : (
          <div className="p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-6 w-56" />
            <Skeleton className="mt-3 h-4 w-40" />
          </div>
        )}
      </div>

      {/* Real platform counter */}
      <div className="flex flex-col justify-between rounded-card bg-pine p-5 text-paper">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-paper/70">
          Live platform data
        </p>
        {platformStats ? (
          <>
            <p className="mt-6 font-mono text-5xl leading-none tabular-nums">
              {platformStats.lessons}
            </p>
            <p className="mt-2 text-sm leading-6 text-paper/85">
              lessons across {platformStats.courses} published courses, with{" "}
              {platformStats.completions} marked complete by students.
            </p>
          </>
        ) : (
          <div className="mt-6 flex flex-col gap-3">
            <Skeleton className="h-10 w-24 bg-pine-deep" />
            <Skeleton className="h-4 w-full bg-pine-deep" />
          </div>
        )}
      </div>

      {/* Real verified review */}
      <div className="rounded-card border border-line bg-surface shadow-[0_1px_0_rgba(27,27,23,0.04)] sm:col-span-2">
        {review ? (
          <div className="p-5">
            <div className="flex items-center justify-between gap-3">
              <Stars value={review.rating} />
              <span className="label">Verified review</span>
            </div>
            <blockquote className="mt-3 text-[15px] leading-7 text-ink">
              &ldquo;{review.comment}&rdquo;
            </blockquote>
            <p className="mt-3 border-t border-line pt-3 text-[13px] text-ink-muted">
              <span className="font-medium text-ink">{review.studentName}</span>
              {" on "}
              <Link
                href={`/courses/${review.courseId}`}
                className="link-underline hover:text-ink"
              >
                {review.courseTitle}
              </Link>
            </p>
          </div>
        ) : (
          <div className="p-5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="mt-3 h-12 w-full" />
          </div>
        )}
      </div>
    </div>
  );
}

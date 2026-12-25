"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Icon } from "@/components/ui/icon";
import type { ApiEnvelope } from "@/types/api";
import type { PlatformStats, Testimonial } from "@/types/marketing";

/**
 * The hero's image collage: the wide study photograph as the main frame,
 * the smaller accent picture breathing over its corner, and one live
 * counter pill taken from /public/stats. The counters only render once
 * the API answers, so the pill never shows an invented number.
 */
export function HeroImages() {
  const stats = useQuery({
    queryKey: ["public", "stats"],
    queryFn: async () => {
      const response = await apiClient.get<ApiEnvelope<PlatformStats>>("/public/stats");
      return response.data.data ?? null;
    },
    staleTime: 60_000,
    retry: 1,
  });

  const platformStats = stats.data;

  return (
    <div className="relative lg:pl-6">
      {/* Main frame */}
      <figure className="unveil unveil-1 img-breathe relative overflow-hidden rounded-card border border-line bg-surface-muted">
        <img
          src="/hero1.webp"
          alt="Students working through a course together at a shared table"
          width={860}
          height={573}
          className="block aspect-[3/2] w-full object-cover"
          fetchPriority="high"
        />
      </figure>

      {/* Accent picture, overlapping the lower edge. Unveil lives on the
          wrapper and the float on the figure: one animation per element. */}
      <div className="unveil unveil-2 absolute -bottom-7 left-4 sm:-bottom-9 lg:-left-2">
        <figure className="float-soft w-36 overflow-hidden rounded-card border-4 border-paper shadow-[0_18px_40px_-24px_rgba(27,27,23,0.6)] sm:w-44">
          <img
            src="/hero2.webp"
            alt=""
            aria-hidden
            width={347}
            height={262}
            className="block aspect-[347/262] w-full object-cover"
          />
        </figure>
      </div>

      {/* Live counter pill */}
      {platformStats ? (
        <div className="rise rise-4 absolute -top-4 right-3 flex items-center gap-2.5 rounded-full border border-line bg-surface px-4 py-2 shadow-[0_12px_28px_-22px_rgba(27,27,23,0.7)] sm:-top-5 sm:right-0">
          <span aria-hidden className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-pine opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-pine" />
          </span>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink">
            {platformStats.courses} courses · {platformStats.lessons} lessons live
          </p>
        </div>
      ) : null}

      {/* Verified review from the testimonials endpoint, pinned bottom-right */}
      <HeroReviewCard />
    </div>
  );
}

function HeroReviewCard() {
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

  const review = testimonial.data;
  if (!review) return null;

  return (
    <div className="rise rise-5 absolute -bottom-7 right-3 hidden max-w-60 rounded-card border border-line bg-surface px-4 py-3 shadow-[0_16px_36px_-26px_rgba(27,27,23,0.7)] sm:block lg:-bottom-9">
      <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-pine">
        <Icon name="check" size={11} strokeWidth={2.4} />
        Verified review
      </p>
      <p className="mt-1.5 line-clamp-3 text-[13px] leading-5 text-ink">
        “{review.comment}”
      </p>
      <p className="mt-1.5 truncate font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
        {review.studentName}
      </p>
    </div>
  );
}

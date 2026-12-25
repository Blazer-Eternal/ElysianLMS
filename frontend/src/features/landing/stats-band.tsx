"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Skeleton } from "@/components/ui/primitives";
import type { ApiEnvelope } from "@/types/api";
import type { PlatformStats } from "@/types/marketing";

const ITEMS: { key: keyof PlatformStats; label: string }[] = [
  { key: "students", label: "Students" },
  { key: "instructors", label: "Instructors" },
  { key: "courses", label: "Published courses" },
  { key: "lessons", label: "Lessons" },
  { key: "completions", label: "Lessons completed" },
];

/**
 * Counts from zero to the real total once the number scrolls into view,
 * over roughly a second with an ease-out curve. Reduced-motion users get
 * the final value immediately.
 */
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let frame = 0;
    let started = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (started || !entries.some((entry) => entry.isIntersecting)) return;
        started = true;
        observer.disconnect();

        // Reduced motion: land on the real number without the ramp.
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setDisplay(value);
          return;
        }

        const start = performance.now();
        const duration = 1100;

        const tick = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(Math.round(value * eased));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display.toLocaleString("en-US")}
    </span>
  );
}

/**
 * Live platform counters. If the API is unreachable the whole band is
 * omitted rather than showing zeros — a marketing claim must never be
 * a placeholder.
 */
export function StatsBand() {
  const query = useQuery({
    queryKey: ["public", "stats"],
    queryFn: async () => {
      const response = await apiClient.get<ApiEnvelope<PlatformStats>>("/public/stats");
      return response.data.data ?? null;
    },
    staleTime: 60_000,
    retry: 1,
  });

  if (query.isError) return null;
  const stats = query.data;
  if (!stats) return <StatsBandSkeleton />;

  return (
    <section aria-label="Platform activity" className="border-b border-line">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
        <div className="flex items-baseline justify-between gap-4 pb-6">
          <p className="label">Elysian in numbers</p>
          <p className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted sm:block">
            Live platform totals
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
          {ITEMS.map((item) => (
            <div key={item.key} className="border-t border-line pt-4">
              <dd className="font-mono text-[1.75rem] leading-none text-ink">
                <CountUp value={stats[item.key]} />
              </dd>
              <dt className="mt-2.5 text-[13px] leading-5 text-ink-muted">{item.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Same skeleton shape, used while the counters load on first paint. */
export function StatsBandSkeleton() {
  return (
    <section aria-hidden className="border-b border-line">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
        <Skeleton className="h-3 w-32" />
        <div className="grid grid-cols-2 gap-6 pt-6 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="border-t border-line pt-4">
              <Skeleton className="h-7 w-20" />
              <Skeleton className="mt-3 h-3.5 w-24" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

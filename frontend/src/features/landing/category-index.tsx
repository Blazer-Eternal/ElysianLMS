"use client";

import Link from "next/link";
import { useCategories } from "@/features/catalog/queries";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/primitives";

/**
 * Subject index: ruled rows that jump straight into a pre-filtered
 * catalog. Hidden entirely if the category list cannot be loaded.
 */
export function CategoryIndex() {
  const query = useCategories();

  if (query.isError) return null;
  const categories = query.data ?? [];

  return (
    <section aria-label="Course subjects" id="subjects" className="border-b border-line bg-surface">
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-8">
          <div>
            <p className="label pb-4">Subjects</p>
            <h2 className="font-display text-[1.75rem] leading-tight font-semibold text-ink sm:text-[2.1rem]">
              Find your field.
            </h2>
          </div>
          <Link
            href="/courses"
            className="link-underline font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted hover:text-ink"
          >
            All subjects →
          </Link>
        </div>

        {query.isLoading ? (
          <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-9 w-full" />
            ))}
          </div>
        ) : (
          <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <li key={category.id} className="border-t border-line">
                <Link
                  href={`/courses?category=${category.id}`}
                  className="group flex items-center justify-between gap-3 py-3.5"
                >
                  <span className="font-display text-lg font-medium text-ink">
                    <span className="link-underline">{category.name}</span>
                  </span>
                  <Icon
                    name="arrow-up-right"
                    size={16}
                    className="text-ink-muted transition-colors group-hover:text-pine"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchPanel } from "@/features/search/search-panel";
import { Skeleton } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Search",
  description: "Search published courses, instructors and subjects on Elysian.",
};

function SearchFallback() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-10">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-4 h-10 w-2/3" />
      <Skeleton className="mt-6 h-13 w-full max-w-2xl" />
      <div className="mt-10 flex flex-col gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-20 w-full" />
        ))}
      </div>
    </div>
  );
}

/** Global search: URL-driven (?q=), grouped results, public route. */
export default function SearchPage() {
  return (
    <Suspense fallback={<SearchFallback />}>
      <SearchPanel />
    </Suspense>
  );
}

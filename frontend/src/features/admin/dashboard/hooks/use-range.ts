"use client";

import { useState } from "react";
import type { AdminRange } from "@/types/dashboard";

/**
 * The console's window selector. Range lives in its own hook so the
 * header (which renders the switcher) and the chart panels (which
 * read the query) meet at the container instead of threading props
 * through every sibling.
 */
export function useRange(initial: AdminRange = "30d") {
  const [range, setRange] = useState<AdminRange>(initial);
  return { range, setRange } as const;
}

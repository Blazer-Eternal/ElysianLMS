import type { AdminRange } from "@/types/dashboard";

/**
 * Shared vocabulary for the admin console: the range switcher's items
 * plus the two small date/label helpers every chart panel needs. Kept
 * here so components/ stays presentational.
 */

export const RANGE_ITEMS: Array<{ value: AdminRange; label: string }> = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
  { value: "12m", label: "12 months" },
];

/** Short "Dec 3" label for a bucket date (YYYY-MM-DD or YYYY-MM-01). */
export function shortDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/** Human window name for subtitles: "30 days". */
export function rangeLabel(range: AdminRange): string {
  return RANGE_ITEMS.find((item) => item.value === range)?.label ?? "30 days";
}

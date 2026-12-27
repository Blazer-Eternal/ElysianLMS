import type { StudyEvent } from "@/types/dashboard";

/**
 * Time-based learning metrics derived from tracked study events (completed
 * lessons + submitted quiz attempts). Everything is bucketed in the
 * browser's timezone so a streak means "days I actually studied, here",
 * never the server's UTC calendar.
 */

export interface DayBucket {
  /** YYYY-MM-DD in local time. */
  key: string;
  minutes: number;
  lessons: number;
  quizzes: number;
}

export type ActivityRange = "day" | "week" | "month";

const pad = (n: number) => String(n).padStart(2, "0");

/** Local calendar day key for an ISO timestamp. */
export function dayKey(at: string | Date): string {
  const date = typeof at === "string" ? new Date(at) : at;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function shiftDays(key: string, delta: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d + delta);
  return dayKey(date);
}

/** The last `count` local days, ascending, starting at today. */
function lastDays(count: number): string[] {
  const today = dayKey(new Date());
  return Array.from({ length: count }, (_, i) => shiftDays(today, i - (count - 1)));
}

/** Group raw events into local-day buckets. */
export function bucketByDay(events: StudyEvent[]): Map<string, DayBucket> {
  const buckets = new Map<string, DayBucket>();
  for (const event of events) {
    const key = dayKey(event.at);
    const bucket = buckets.get(key) ?? { key, minutes: 0, lessons: 0, quizzes: 0 };
    bucket.minutes += event.minutes;
    if (event.kind === "lesson") bucket.lessons += 1;
    else bucket.quizzes += 1;
    buckets.set(key, bucket);
  }
  return buckets;
}

/**
 * Consecutive active days ending today (or yesterday when today is not
 * studied yet — a streak is not broken before the day is over).
 */
export function currentStreak(buckets: Map<string, DayBucket>): number {
  const today = dayKey(new Date());
  let cursor = buckets.has(today) ? today : shiftDays(today, -1);
  let streak = 0;
  while (buckets.has(cursor)) {
    streak += 1;
    cursor = shiftDays(cursor, -1);
  }
  return streak;
}

export interface ChartBar {
  label: string;
  value: number;
  hint: string;
  lessons: number;
}

const HOUR = (minutes: number) => `${(minutes / 60).toFixed(1)}h`;

/**
 * Bars for the activity chart in one of three windows:
 * day   → last 7 days, one bar per day (M T W T F S S)
 * week  → last 8 weeks, one bar per week
 * month → last 12 months, one bar per month
 */
export function activityBars(
  events: StudyEvent[],
  range: ActivityRange
): { bars: ChartBar[]; totalMinutes: number; totalLessons: number } {
  const buckets = bucketByDay(events);

  if (range === "day") {
    const keys = lastDays(7);
    const bars = keys.map((key) => {
      const bucket = buckets.get(key);
      const date = new Date(`${key}T12:00:00`);
      return {
        label: date.toLocaleDateString("en-US", { weekday: "narrow" }),
        value: bucket?.minutes ?? 0,
        lessons: bucket?.lessons ?? 0,
        hint: `${date.toLocaleDateString("en-US", { weekday: "long" })} · ${
          bucket?.minutes ? HOUR(bucket.minutes) : "no study"
        }${bucket?.lessons ? ` · ${bucket.lessons} lessons` : ""}`,
      };
    });
    return summarize(bars);
  }

  if (range === "week") {
    const today = dayKey(new Date());
    const bars: ChartBar[] = [];
    for (let w = 7; w >= 0; w--) {
      let minutes = 0;
      let lessons = 0;
      for (let d = 0; d < 7; d++) {
        const key = shiftDays(today, -(w * 7 + d));
        const bucket = buckets.get(key);
        if (bucket) {
          minutes += bucket.minutes;
          lessons += bucket.lessons;
        }
      }
      const start = shiftDays(today, -(w * 7 + 6));
      const startLabel = new Date(`${start}T12:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      bars.push({
        label: w === 0 ? "This wk" : startLabel.replace(" ", "\u00A0"),
        value: minutes,
        lessons,
        hint: `${startLabel} · ${minutes ? HOUR(minutes) : "no study"}${
          lessons ? ` · ${lessons} lessons` : ""
        }`,
      });
    }
    return summarize(bars);
  }

  const bars: ChartBar[] = [];
  const now = new Date();
  for (let m = 11; m >= 0; m--) {
    const anchor = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const prefix = `${anchor.getFullYear()}-${pad(anchor.getMonth() + 1)}`;
    let minutes = 0;
    let lessons = 0;
    for (const [key, bucket] of buckets) {
      if (key.startsWith(prefix)) {
        minutes += bucket.minutes;
        lessons += bucket.lessons;
      }
    }
    bars.push({
      label: anchor.toLocaleDateString("en-US", { month: "narrow" }),
      value: minutes,
      lessons,
      hint: `${anchor.toLocaleDateString("en-US", { month: "long", year: "numeric" })} · ${
        minutes ? HOUR(minutes) : "no study"
      }${lessons ? ` · ${lessons} lessons` : ""}`,
    });
  }
  return summarize(bars);
}

function summarize(bars: ChartBar[]): {
  bars: ChartBar[];
  totalMinutes: number;
  totalLessons: number;
} {
  const totalMinutes = bars.reduce((sum, bar) => sum + bar.value, 0);
  const totalLessons = bars.reduce((sum, bar) => sum + bar.lessons, 0);
  return { bars, totalMinutes, totalLessons };
}

/** "12.5 h" / "45 m" label for a minute total. */
export function hoursLabel(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = minutes / 60;
  return `${hours >= 10 ? Math.round(hours) : Math.round(hours * 10) / 10}h`;
}

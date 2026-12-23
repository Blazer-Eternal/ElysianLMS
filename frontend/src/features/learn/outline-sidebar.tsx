"use client";

import { Icon } from "@/components/ui/icon";
import { ProgressBar } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import type { CourseProgress } from "@/types/progress";
import { flattenLessons } from "@/features/learn/queries";

/**
 * Right rail of the course player: course completion percentage first,
 * then every lesson in reading order as a numbered row with a progress
 * ring (quiz best score fills the ring when the lesson is not yet
 * complete). Sections stay visible as small header rows so the flat
 * list keeps its curriculum shape. Selection is reported upward.
 */
export function OutlineSidebar({
  courseId,
  progress,
  activeLessonId,
  courseTitle,
  onSelect,
  className,
}: {
  courseId: number;
  progress: CourseProgress;
  activeLessonId: number | null;
  courseTitle?: string;
  onSelect: (lessonId: number) => void;
  className?: string;
}) {
  const quizzesByLesson = new Map(progress.quizzes.map((quiz) => [quiz.lessonId, quiz]));
  const lessons = flattenLessons(progress);

  // Flat list with section header markers between groups.
  const rows: Array<
    | { kind: "section"; key: string; title: string; index: number }
    | {
        kind: "lesson";
        key: string;
        lesson: (typeof lessons)[number];
        position: number;
      }
  > = [];
  let sectionSeen = "";
  let sectionCount = 0;
  let position = 0;
  for (const lesson of lessons) {
    if (lesson.sectionTitle !== sectionSeen) {
      sectionSeen = lesson.sectionTitle;
      rows.push({
        kind: "section",
        key: `s-${lesson.sectionId}`,
        title: lesson.sectionTitle,
        index: ++sectionCount,
      });
    }
    rows.push({ kind: "lesson", key: `l-${lesson.lessonId}`, lesson, position: ++position });
  }

  return (
    <div className={cn("flex flex-col", className)}>
      {/* Completion header */}
      <div className="border-b border-line px-5 py-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="label">Course completion</p>
          <p className="font-mono text-2xl leading-none tabular-nums text-pine">
            {progress.percent}%
          </p>
        </div>
        <div className="mt-3">
          <ProgressBar value={progress.percent} />
        </div>
        <p className="mt-2 text-[13px] text-ink-muted">
          {progress.completedLessons} of {lessons.length || progress.totalLessons} lessons
          complete
        </p>
        {courseTitle ? (
          <a
            href={`/courses/${courseId}`}
            className="link-underline mt-3 inline-block font-display text-[15px] font-semibold text-ink hover:text-pine"
          >
            {courseTitle}
          </a>
        ) : null}
      </div>

      {/* Numbered lesson list */}
      <nav aria-label="Lessons" className="flex-1 overflow-y-auto px-3 py-4">
        <ol className="flex flex-col gap-1">
          {rows.map((row) =>
            row.kind === "section" ? (
              <li key={row.key} className="px-2.5 pt-3 pb-1 first:pt-0">
                <p className="flex items-baseline gap-2">
                  <span className="font-mono text-[11px] text-pine">
                    {String(row.index).padStart(2, "0")}
                  </span>
                  <span className="text-[13px] font-semibold text-ink">{row.title}</span>
                </p>
              </li>
            ) : (
              <LessonRow
                key={row.key}
                lesson={row.lesson}
                position={row.position}
                quiz={quizzesByLesson.get(row.lesson.lessonId) ?? null}
                active={row.lesson.lessonId === activeLessonId}
                onSelect={onSelect}
              />
            )
          )}
        </ol>
      </nav>
    </div>
  );
}

function LessonRow({
  lesson,
  position,
  quiz,
  active,
  onSelect,
}: {
  lesson: ReturnType<typeof flattenLessons>[number];
  position: number;
  quiz: { quizId: number; bestScore: number | null } | null;
  active: boolean;
  onSelect: (lessonId: number) => void;
}) {
  const best = quiz?.bestScore ?? null;
  const percent = lesson.completed ? 100 : (best ?? 0);

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(lesson.lessonId)}
        aria-current={active ? "true" : undefined}
        className={cn(
          "flex w-full items-center gap-3 rounded-(--radius-control) border px-2.5 py-2.5 text-left transition-colors",
          active
            ? "border-pine bg-pine-soft"
            : "border-transparent hover:bg-surface-muted"
        )}
      >
        <span
          aria-hidden
          className={cn(
            "flex size-6 shrink-0 items-center justify-center font-mono text-[12px] tabular-nums",
            active ? "text-pine" : "text-ink-muted"
          )}
        >
          {position}
        </span>

        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block text-[13px] leading-5",
              active ? "font-semibold text-ink" : "text-ink"
            )}
          >
            {lesson.title}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2">
            {lesson.isPreview ? (
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                preview
              </span>
            ) : null}
            {quiz ? (
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-amber">
                quiz{best !== null ? ` · best ${best}%` : ""}
              </span>
            ) : null}
          </span>
        </span>

        <ProgressRing percent={percent} completed={lesson.completed} active={active} />
      </button>
    </li>
  );
}

/** Small SVG ring: full pine when complete, quiz score when attempted, empty otherwise. */
function ProgressRing({
  percent,
  completed,
  active,
}: {
  percent: number;
  completed: boolean;
  active: boolean;
}) {
  const size = 26;
  const stroke = 2.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = (percent / 100) * circumference;

  const strokeColor = completed
    ? "var(--pine)"
    : percent > 0
      ? "var(--amber)"
      : active
        ? "var(--pine)"
        : "var(--line-strong)";

  return (
    <span
      aria-hidden
      className="relative flex size-[26px] shrink-0 items-center justify-center"
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-muted)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - filled}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">
        {completed ? (
          <Icon name="check" size={11} strokeWidth={2.4} className="text-pine" />
        ) : percent > 0 ? (
          <span className="font-mono text-[8px] leading-none tabular-nums text-amber">
            {percent}
          </span>
        ) : null}
      </span>
    </span>
  );
}

import { cn, initialsOf } from "@/lib/utils";
import { CourseCover } from "@/features/catalog/course-cover";

/**
 * Course thumbnail with graceful fallback: an API-provided image wins;
 * when a `category` is passed the tile is known to be a course, so an
 * illustrated cover takes over; people and unknown kinds keep the
 * typographic tile (no broken images, no stock photography).
 */
export function Thumb({
  url,
  title,
  category,
  className,
  size = "md",
}: {
  url?: string | null;
  title: string;
  /** Presence marks this thumb as a course: renders the category cover
   *  when there is no photo. Pass null for a course of unknown category. */
  category?: string | null;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const dimension =
    size === "sm" ? "size-10 text-base" : size === "lg" ? "size-20 text-3xl" : "size-14 text-2xl";

  if (url) {
    return (
      <img
        src={url}
        alt=""
        aria-hidden
        className={cn(
          "shrink-0 rounded-lg border border-line bg-surface-muted object-cover",
          dimension,
          className
        )}
      />
    );
  }

  if (category !== undefined) {
    return (
      <span
        aria-hidden
        className={cn(
          "block shrink-0 overflow-hidden rounded-lg border border-line",
          dimension,
          className
        )}
      >
        <CourseCover category={category} />
      </span>
    );
  }

  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg bg-pine-soft font-display font-semibold text-pine",
        dimension,
        className
      )}
    >
      {initialsOf(title)}
    </span>
  );
}

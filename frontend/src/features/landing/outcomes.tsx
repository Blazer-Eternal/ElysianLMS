import { Icon } from "@/components/ui/icon";

/**
 * Outcomes table: every row pairs a concrete platform behaviour with the
 * learner benefit it produces. Static copy, but every claim maps to a
 * real feature (server scoring, enrollment-gated reviews, /verify codes,
 * payment reconciliation). Green pills mirror the reference layout.
 */
const ROWS: Array<{ detail: string; gain: string }> = [
  {
    detail:
      "Resume links open the last lesson you marked complete, so a course never restarts from the top.",
    gain: "Resume where you left off",
  },
  {
    detail:
      "Quiz answers are scored on the server against the pass mark the instructor published. Attempts and best scores stay visible.",
    gain: "Server-scored quizzes",
  },
  {
    detail:
      "Only students who finished a course can leave a review, and only once. Averages come from real enrollments.",
    gain: "Verified reviews",
  },
  {
    detail:
      "Finish every lesson in every section and receive a certificate with a code anyone can check at /verify.",
    gain: "Verifiable certificates",
  },
  {
    detail:
      "Pay with eSewa or Khalti. An admin matches the transaction before your enrollment unlocks.",
    gain: "Confirmed payments",
  },
  {
    detail:
      "Notes and bookmarks attach to individual lessons and stay private to you, never shared with the instructor.",
    gain: "Private notes and bookmarks",
  },
];

export function OutcomesSection() {
  return (
    <section id="experience" className="border-b border-line bg-surface">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="max-w-2xl pb-8">
          <p className="label pb-4">Learning experience</p>
          <h2 className="font-display text-[2rem] leading-tight font-semibold text-ink sm:text-[2.5rem]">
            What you get, and how it works.
          </h2>
          <p className="mt-4 text-[15px] leading-7 text-ink-muted">
            Each line below is a mechanism in the product, not a promise.
            Nothing here is aspirational: you can watch it happen in your
            dashboard.
          </p>
        </div>

        <div className="overflow-hidden rounded-card border border-line">
          <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-line bg-surface-muted px-5 py-3 sm:px-6">
            <p className="label">How the platform behaves</p>
            <p className="label hidden sm:block">What you gain</p>
          </div>

          {ROWS.map((row) => (
            <div
              key={row.gain}
              className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-line px-5 py-4 last:border-b-0 sm:px-6"
            >
              <p className="flex gap-3 text-[15px] leading-6 text-ink-muted">
                <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine">
                  <Icon name="check" size={12} strokeWidth={2.2} />
                </span>
                <span>{row.detail}</span>
              </p>
              <span className="justify-self-end rounded-full bg-pine px-3.5 py-1.5 text-center text-[13px] leading-tight font-medium text-paper sm:whitespace-nowrap">
                {row.gain}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

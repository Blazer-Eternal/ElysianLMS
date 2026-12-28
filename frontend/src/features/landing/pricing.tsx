import { Icon } from "@/components/ui/icon";
import { ButtonLink } from "@/components/ui/button";
import { AuthCtaLink } from "@/components/auth/auth-cta";

/**
 * Honest pricing: free courses stay free, paid courses are one-time
 * purchases confirmed through the payment queue. No invented tiers.
 */
const FREE_POINTS = [
  "Enrol instantly, no card required",
  "Full progress tracking and quizzes",
  "Notes, bookmarks and certificates",
  "Verified reviews once you finish",
];

const PAID_POINTS = [
  "One-time price set by the instructor",
  "eSewa or Khalti, confirmed by an admin",
  "Lifetime access to the course",
  "Same features as free courses",
];

export function PricingSection() {
  return (
    <section id="pricing" className="border-b border-line bg-surface">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="max-w-2xl pb-8">
          <p className="label pb-4">Pricing</p>
          <h2 className="font-display text-[2rem] leading-tight font-semibold text-ink sm:text-[2.5rem]">
            Free to learn. Fair to sell.
          </h2>
          <p className="mt-4 text-[15px] leading-7 text-ink-muted">
            Students pay nothing to learn. Instructors set their own prices
            and keep what they earn: Elysian charges no platform fee on
            free courses.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Free */}
          <div className="flex flex-col rounded-card border border-line bg-paper p-6 sm:p-8">
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-5">
              <div>
                <p className="label">Free courses</p>
                <p className="mt-2 font-display text-3xl font-semibold text-ink">
                  $0
                  <span className="ml-2 font-sans text-sm font-normal text-ink-muted">
                    always
                  </span>
                </p>
              </div>
              <span className="rounded-full border border-pine/35 bg-pine-soft px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-pine">
                Open now
              </span>
            </div>

            <ul className="flex flex-1 flex-col gap-3.5 pt-5">
              {FREE_POINTS.map((point) => (
                <li key={point} className="flex gap-3 text-sm leading-6 text-ink-muted">
                  <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine">
                    <Icon name="check" size={12} strokeWidth={2} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-7">
              <ButtonLink href="/courses" variant="secondary" className="w-full">
                Browse free courses
              </ButtonLink>
            </div>
          </div>

          {/* Paid */}
          <div className="flex flex-col rounded-card border border-line bg-paper p-6 sm:p-8">
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-5">
              <div>
                <p className="label">Paid courses</p>
                <p className="mt-2 font-display text-3xl font-semibold text-ink">
                  One-time
                  <span className="ml-2 font-sans text-sm font-normal text-ink-muted">
                    per course
                  </span>
                </p>
              </div>
              <span className="rounded-full border border-line-strong bg-surface px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                eSewa · Khalti
              </span>
            </div>

            <ul className="flex flex-1 flex-col gap-3.5 pt-5">
              {PAID_POINTS.map((point) => (
                <li key={point} className="flex gap-3 text-sm leading-6 text-ink-muted">
                  <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine">
                    <Icon name="check" size={12} strokeWidth={2} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-7">
              <AuthCtaLink className="w-full" authLabel="Open your dashboard">
                Create an account
              </AuthCtaLink>
            </div>
          </div>
        </div>

        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
          Prices are set by instructors · Payments are verified before access
          is granted
        </p>
      </div>
    </section>
  );
}

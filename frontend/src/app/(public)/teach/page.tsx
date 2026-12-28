import type { Metadata } from "next";
import { ApplyPanel } from "@/features/applications/apply-panel";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Teach on Elysian",
  description:
    "Apply to teach on Elysian: tell us your expertise and qualifications, and an admin reviews every application by hand.",
};

const STEPS: Array<{ step: string; title: string; body: string }> = [
  {
    step: "01",
    title: "Apply with your record",
    body: "Your headline, areas of expertise, and the qualifications behind them. Real details read faster than a form letter.",
  },
  {
    step: "02",
    title: "An admin reviews it",
    body: "Every application is read by a person, not a filter. Decisions arrive as an in-app notification, usually within a couple of days.",
  },
  {
    step: "03",
    title: "Teach and publish",
    body: "Approval upgrades your account to instructor: build a curriculum, submit the course, and go live after review.",
  },
];

const FIT: Array<[string, string]> = [
  [
    "Practitioners",
    "Working engineers, designers, analysts and operators who can teach from current practice rather than a stale syllabus.",
  ],
  [
    "Educators",
    "Teachers and tutors who want a place where quizzes are scored on the server and progress is visible instead of guessed.",
  ],
  [
    "Specialists",
    "Deep knowledge in a narrow area: language exam prep, instrument technique, niche tooling. Narrow is fine; vague is not.",
  ],
];

export default function TeachPage() {
  return (
    <>
      {/* Hero */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <p className="label pb-4">Teach on Elysian</p>
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <h1 className="max-w-2xl font-display text-[clamp(2.1rem,4.4vw,3.4rem)] leading-[1.08] font-semibold text-ink">
                Teach the thing you actually know.
              </h1>
              <p className="mt-6 max-w-xl text-[17px] leading-8 text-ink-muted">
                Elysian keeps the path short: one application, one review, and a
                workspace where your course goes live only after an admin has
                read it. Students see your real name on their certificates.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#apply"
                  className="inline-flex h-11 items-center gap-2 rounded-(--radius-control) border border-pine bg-pine px-5 text-sm font-medium text-paper transition-[transform,background-color] duration-150 hover:-translate-y-px hover:bg-pine-deep"
                >
                  Start your application
                </a>
                <ButtonLink href="/courses" variant="secondary" size="md">
                  See what is already live
                </ButtonLink>
              </div>
            </div>

            <dl className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-3 lg:grid-cols-1">
              {[
                ["0%", "platform fee on your first payout", "until you hit the published-course threshold"],
                ["1 review", "before a course goes live", "an admin reads the whole curriculum"],
                ["Lifetime", "access for your students", "they keep it as you keep improving it"],
              ].map(([value, label, detail]) => (
                <div key={label} className="bg-paper px-5 py-4">
                  <dt className="font-display text-2xl font-semibold text-ink">{value}</dt>
                  <dd className="mt-1 text-sm leading-5 text-ink">{label}</dd>
                  <dd className="mt-1 text-[13px] leading-5 text-ink-muted">{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="border-b border-line">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <p className="label pb-4">How it works</p>
          <h2 className="max-w-2xl font-display text-[clamp(1.7rem,3vw,2.4rem)] leading-tight font-semibold text-ink">
            Three steps, no gatekeeping theatre.
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((item) => (
              <div key={item.step} className="rule-top pt-5">
                <p className="font-mono text-[11px] tracking-[0.12em] text-ink-muted">{item.step}</p>
                <h3 className="mt-2 font-display text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-2.5 text-[15px] leading-7 text-ink-muted">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who fits */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
            <div>
              <p className="label pb-4">Who fits</p>
              <h2 className="font-display text-[2rem] leading-tight font-semibold text-ink">
                We read for substance.
              </h2>
              <p className="mt-4 max-w-sm text-[15px] leading-7 text-ink-muted">
                You do not need a famous employer. You need a subject you can
                explain in order, and the record to back it up.
              </p>
            </div>
            <div className="grid gap-8 sm:grid-cols-3">
              {FIT.map(([title, body]) => (
                <div key={title} className="rule-top pt-5">
                  <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
                  <p className="mt-2.5 text-[15px] leading-7 text-ink-muted">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Application form */}
      <section id="apply" className="scroll-mt-24">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="label pb-4">Application</p>
              <h2 className="font-display text-[2rem] leading-tight font-semibold text-ink">
                Tell us what you teach.
              </h2>
              <p className="mt-4 text-[15px] leading-7 text-ink-muted">
                Account required, students only: teachers, TAs and admins
                already have authoring access. One open application at a time.
              </p>
              <ul className="mt-6 flex flex-col gap-2.5 text-sm leading-6 text-ink-muted">
                {[
                  "Headline, expertise and qualifications are required.",
                  "A note with links (portfolio, past courses) is optional.",
                  "You are notified in-app when a decision is made.",
                ].map((line) => (
                  <li key={line} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 size-1.5 flex-none rounded-full bg-pine" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <ApplyPanel />
          </div>
        </div>
      </section>
    </>
  );
}

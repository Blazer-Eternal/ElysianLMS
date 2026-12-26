import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FeaturedCourses } from "@/features/landing/featured-courses";
import { CategoryIndex } from "@/features/landing/category-index";
import { OutcomesSection } from "@/features/landing/outcomes";
import { HeroPhotos } from "@/features/landing/hero-images";
import { Reveal } from "@/features/landing/reveal";
import { InstructorSection } from "@/features/landing/instructors";
import { TestimonialSection } from "@/features/landing/testimonials";
import { PricingSection } from "@/features/landing/pricing";
import { FaqSection } from "@/features/landing/faq";

export const metadata: Metadata = {
  description:
    "Elysian is a calm learning platform: structured courses, server-scored quizzes, measurable progress, verified reviews and certificates you can verify.",
  openGraph: {
    title: "Elysian · A calm place to learn things properly",
    description:
      "Structured courses, server-scored quizzes, measurable progress and verified reviews.",
    type: "website",
  },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Elysian",
  description:
    "A calm learning platform with structured courses, server-scored quizzes and measurable progress.",
};

/**
 * Landing page. A dramatic full-bleed hero: the study photograph is the
 * stage, the headline sits on top of it, and the framed prints pop
 * forward with real depth. Below, editorial ruled sections instead of
 * card grids. Motion is restrained (staggered entrances, image unveils)
 * and collapses under prefers-reduced-motion. Data-backed sections
 * (catalog, instructors, reviews) render live and remove themselves if
 * the API is unavailable.
 */
export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />

      {/* ------------------------------- Hero ------------------------------- */}
      {/* Full-bleed stage: photograph behind everything, headline on top
          of it, framed prints popping forward in front of the headline,
          supporting copy and CTAs below the images. */}
      <section className="border-b border-line">
        <div className="relative isolate overflow-hidden">
          <img
            src="/hero1.webp"
            alt=""
            aria-hidden="true"
            width={860}
            height={573}
            className="absolute inset-0 h-full w-full object-cover"
            fetchPriority="high"
          />
          {/* Flat tint for legibility: one solid wash, never a gradient */}
          <div className="absolute inset-0 bg-[#131410]/60" aria-hidden="true" />

          <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 pt-16 pb-16 sm:px-6 lg:min-h-[86vh] lg:grid-cols-[1.06fr_0.94fr] lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:px-10 lg:pt-24 lg:pb-24">
            {/* Headline over the photograph */}
            <div className="relative z-10 lg:col-start-1 lg:row-start-1">
              <p className="rise rise-1 label pb-5 text-[#faf8f3]/70">
                Structured learning, honestly measured
              </p>

              <h1 className="rise rise-1 max-w-[13ch] font-display text-[clamp(2.5rem,6vw,5rem)] leading-[1.03] font-semibold tracking-[-0.02em] text-[#faf8f3] [text-shadow:0_2px_28px_rgba(0,0,0,0.45)]">
                A calm place to learn things properly.
              </h1>
            </div>

            {/* The three photographs: framed prints that stand out in
                front of the headline (z above it), copy sits below */}
            <HeroPhotos />

            {/* Copy below the images */}
            <div className="relative z-10 flex flex-col items-start lg:col-start-1 lg:row-start-2 lg:justify-end">
              <p className="rise rise-2 max-w-xl text-lg leading-8 text-[#faf8f3]/85">
                Elysian keeps online courses honest: sections that build in
                order, quizzes scored on the server, progress you can measure,
                and reviews written only by students who actually finished the
                course.
              </p>

              <div className="rise rise-3 mt-8 flex flex-wrap gap-3">
                <ButtonLink
                  href="/register"
                  size="lg"
                  iconEnd="arrow-right"
                  className="border-paper bg-paper text-pine hover:border-white hover:bg-white"
                >
                  Create your account
                </ButtonLink>
                <ButtonLink
                  href="/courses"
                  size="lg"
                  variant="quiet"
                  className="border-paper/40 text-paper hover:border-paper hover:bg-white/10 hover:text-paper"
                >
                  Browse the catalog
                </ButtonLink>
              </div>

              <p className="rise rise-4 mt-7 font-mono text-[11px] uppercase tracking-[0.14em] text-[#faf8f3]/60">
                Free courses open instantly · No card required
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------- Featured courses ------------------------ */}
      <FeaturedCourses />

      {/* ------------------------------ Subjects ---------------------------- */}
      <CategoryIndex />

      {/* ---------------------------- How it works ---------------------------- */}
      <section id="how-it-works" className="border-b border-line">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-10 lg:py-24">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="label pb-4">How it works</p>
            <h2 className="font-display text-[2rem] leading-tight font-semibold text-ink sm:text-[2.5rem]">
              Four steps, start to finish.
            </h2>
            <p className="mt-4 text-[15px] leading-6 text-ink-muted">
              Nothing hidden, nothing gamified. You always know where you
              stand in a course.
            </p>
          </div>

          <ol className="flex flex-col">
            {[
              [
                "01",
                "Enroll",
                "Free courses open the moment you click enroll. Paid courses create an order that an admin confirms, and enrollment unlocks as soon as the payment is marked paid.",
              ],
              [
                "02",
                "Learn in order",
                "Courses are sections of lessons: reading, video, and preview lessons anyone can watch before enrolling. Each completed lesson is recorded as progress.",
              ],
              [
                "03",
                "Prove it with quizzes",
                "Every quiz has a published pass mark. Answers are submitted once, scored on the server, and your attempts and best scores stay visible.",
              ],
              [
                "04",
                "Review what you took",
                "Finished a course? Leave a rating and a comment. Reviews are tied to real enrollments, so the average on a course page means something.",
              ],
            ].map(([index, title, text], step) => (
              <Reveal as="li" key={index} delay={step * 70} className="rule-top mt-8 first:mt-0">
                <div className="grid gap-x-6 gap-y-2 sm:grid-cols-[3rem_1fr]">
                  <span className="font-mono text-sm text-pine">{index}</span>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-ink">{title}</h3>
                    <p className="mt-2 max-w-xl text-[15px] leading-7 text-ink-muted">{text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* --------------------------- Outcomes table -------------------------- */}
      <OutcomesSection />

      {/* ------------------------------ Two sides ----------------------------- */}
      <section className="border-b border-line">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-24">
          <Reveal delay={0}>
            <p className="label pb-4">For learners</p>
            <h2 className="font-display text-[1.9rem] leading-tight font-semibold text-ink">
              Know exactly how far you are.
            </h2>
            <ul className="mt-6 flex flex-col">
              {[
                ["Progress per course", "Completed lessons, percent done, and your resume point on one dashboard."],
                ["Honest results", "Quiz scores, pass marks, and attempt history in plain numbers."],
                ["Your workspace", "Enrollments, pending orders, notes, bookmarks and certificates in one place."],
              ].map(([title, text]) => (
                <li key={title} className="flex gap-4 border-t border-line py-4 first:border-t-0 first:pt-0">
                  <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine">
                    <Icon name="check" size={13} strokeWidth={2} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{title}</span>
                    <span className="mt-1 block text-sm leading-6 text-ink-muted">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={120}>
            <p className="label pb-4">For teachers</p>
            <h2 className="font-display text-[1.9rem] leading-tight font-semibold text-ink">
              A builder that stays out of the way.
            </h2>
            <ul className="mt-6 flex flex-col">
              {[
                ["Outline first", "Sections and lessons reorder with explicit moves, not drag guesswork."],
                ["Quizzes attached to lessons", "Two to eight options per question, one correct answer, a pass mark you set."],
                ["Review before publish", "Submit a draft for review, fix what gets rejected, archive when done."],
              ].map(([title, text]) => (
                <li key={title} className="flex gap-4 border-t border-line py-4 first:border-t-0 first:pt-0">
                  <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine">
                    <Icon name="check" size={13} strokeWidth={2} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{title}</span>
                    <span className="mt-1 block text-sm leading-6 text-ink-muted">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------- Instructors --------------------------- */}
      <InstructorSection />

      {/* ---------------------------- Testimonials --------------------------- */}
      <TestimonialSection />

      {/* ------------------------------- Pricing ----------------------------- */}
      <PricingSection />

      {/* -------------------------------- FAQ -------------------------------- */}
      <FaqSection />

      {/* -------------------------------- CTA -------------------------------- */}
      <section>
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
          <div className="rounded-card bg-pine px-6 py-12 sm:px-12 lg:py-16">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <h2 className="font-display text-[2rem] leading-tight font-semibold text-paper sm:text-[2.6rem]">
                  Pick a course. Start today.
                </h2>
                <p className="mt-4 max-w-xl text-[15px] leading-7 text-paper/85">
                  Create an account in a minute, or browse the catalog first.
                  Free courses are open the moment you enroll.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink
                  href="/register"
                  size="lg"
                  variant="secondary"
                  className="border-paper bg-paper text-pine hover:border-white hover:bg-white"
                >
                  Create account
                </ButtonLink>
                <ButtonLink
                  href="/courses"
                  size="lg"
                  variant="quiet"
                  className="border-paper/40 text-paper hover:border-paper hover:bg-pine-deep hover:text-paper"
                >
                  Browse catalog
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

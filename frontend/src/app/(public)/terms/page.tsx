import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "The agreement behind an Elysian account: what you can expect from us, and what we expect from you.",
};

const SECTIONS: Array<{ title: string; paragraphs: string[] }> = [
  {
    title: "Your account",
    paragraphs: [
      "You need an account to enroll, track progress, take quizzes and write reviews. Provide your real name and a working email address: they appear on your certificates and reviews, and we use the email to reset your password.",
      "One person, one account. Keep your password to yourself and tell us right away if you think someone else has it.",
    ],
  },
  {
    title: "Courses and purchases",
    paragraphs: [
      "Free courses stay free. Paid courses are one-time purchases at the price the instructor sets, paid through eSewa or Khalti, and enrollment unlocks once the payment is confirmed.",
      "A purchase gives you lifetime access to that course as it exists at the time of purchase, including updates the instructor ships later.",
    ],
  },
  {
    title: "Instructor content",
    paragraphs: [
      "Instructors keep the rights to the material they publish. By publishing on Elysian they license it to the platform for the purpose of teaching it to enrolled students.",
      "Courses are reviewed by an admin before they go live. Content that breaks the law, misleads students, or infringes someone else's work is removed.",
    ],
  },
  {
    title: "Acceptable use",
    paragraphs: [
      "Do not share quiz answers to game scores, scrape the catalog, harass other members, or post reviews for courses you did not complete. Reviews are tied to real enrollments on purpose.",
      "Accounts used to circumvent the platform may be suspended.",
    ],
  },
  {
    title: "Ending access",
    paragraphs: [
      "You can stop using Elysian at any time. We may suspend accounts that break these terms, and we will tell you when we do.",
      "If we shut the platform down, paid enrollments that have not been delivered become eligible for a refund.",
    ],
  },
  {
    title: "Changes",
    paragraphs: [
      "These terms may change as the product does. The version date below always reflects the current text, and material changes will be announced on the site.",
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <p className="label pb-4">Legal</p>
          <h1 className="max-w-3xl font-display text-[clamp(2.1rem,4.4vw,3.4rem)] leading-[1.08] font-semibold text-ink">
            Terms &amp; Conditions
          </h1>
          <p className="mt-6 max-w-2xl text-[17px] leading-8 text-ink-muted">
            The agreement behind an Elysian account: what you can expect from
            us, and what we expect from you.
          </p>
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
            Last updated 28 December 2026
          </p>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="label pb-4">The agreement</p>
              <h2 className="font-display text-[2rem] leading-tight font-semibold text-ink">
                Plain rules, no fine print games.
              </h2>
              <p className="mt-4 text-[15px] leading-7 text-ink-muted">
                Creating an account means accepting these terms. The signup
                step records the date you accepted them.
              </p>
            </div>

            <div className="flex flex-col">
              {SECTIONS.map((section) => (
                <div key={section.title} className="rule-top py-7 first:border-t-0 first:pt-0">
                  <h3 className="font-display text-xl font-semibold text-ink">
                    {section.title}
                  </h3>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="mt-3 max-w-2xl text-[15px] leading-7 text-ink-muted">
                      {paragraph}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

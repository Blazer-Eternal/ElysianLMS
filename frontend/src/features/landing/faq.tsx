import { Icon } from "@/components/ui/icon";

/** Common student questions, answered plainly. Native <details> for a11y. */
const QUESTIONS: { question: string; answer: string }[] = [
  {
    question: "Do I need to pay to start learning?",
    answer:
      "No. Free courses open the moment you enroll — no card, no trial timer. Paid courses are one-time purchases confirmed through eSewa or Khalti before access is granted.",
  },
  {
    question: "How is a course marked as completed?",
    answer:
      "By finishing it: every lesson in every section is recorded as progress on the server. Opening a lesson is not enough — you mark it complete, and your percentage reflects only completed work.",
  },
  {
    question: "How do quizzes and exams get scored?",
    answer:
      "Answers are submitted once and scored on the server; correct answers are never sent to the browser before submission. Each quiz publishes its pass mark, and your attempts and best scores stay visible.",
  },
  {
    question: "Can I review a course I haven't taken?",
    answer:
      "No. Reviews are tied to real enrolments and limited to one review per course, so ratings come from students who actually had access.",
  },
  {
    question: "Do I get a certificate?",
    answer:
      "Yes. Finish every lesson in an enrolled course and a certificate is issued with a unique verification code that anyone can check on a public verification page.",
  },
  {
    question: "What can instructors see about my progress?",
    answer:
      "Your lesson completions, quiz attempts and scores within their courses — nothing outside them. Instructors and TAs share the same course workspace under explicit roles.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="border-b border-line">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-10 lg:py-24">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="label pb-4">FAQ</p>
          <h2 className="font-display text-[2rem] leading-tight font-semibold text-ink sm:text-[2.4rem]">
            Questions students actually ask.
          </h2>
          <p className="mt-4 text-[15px] leading-6 text-ink-muted">
            Still unsure? Create an account and browse first — nothing is
            charged until you enroll in a paid course.
          </p>
        </div>

        <div className="flex flex-col">
          {QUESTIONS.map((item) => (
            <details key={item.question} className="group border-t border-line first:border-t-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 marker:hidden">
                <span className="font-display text-lg font-medium text-ink">
                  {item.question}
                </span>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-line text-ink-muted transition-colors group-open:border-line-strong group-open:text-ink">
                  <Icon name="chevron-down" size={15} className="transition-transform duration-200 group-open:rotate-180" />
                </span>
              </summary>
              <p className="max-w-2xl pb-5 text-[15px] leading-7 text-ink-muted">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

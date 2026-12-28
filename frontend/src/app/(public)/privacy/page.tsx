import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What Elysian collects, why we collect it, and the control you keep over your data.",
};

const SECTIONS: Array<{ title: string; paragraphs: string[] }> = [
  {
    title: "What we collect",
    paragraphs: [
      "Your account stores your name, email address, a hashed password, and the profile details you choose to add: phone, country, preferred language, headline, bio and profile picture.",
      "While you learn we record enrollments, lesson progress, quiz attempts, orders, notes, bookmarks, reviews and certificates. These are the raw material of your dashboards.",
    ],
  },
  {
    title: "Why we collect it",
    paragraphs: [
      "To run your account (sign-in, password reset, certificates with your real name), to show you accurate progress, to confirm payments, and to let instructors and admins answer questions about their courses.",
      "We do not sell your data. We do not run advertising trackers across the site.",
    ],
  },
  {
    title: "Payment details",
    paragraphs: [
      "Card and wallet payments happen on eSewa and Khalti. We record the confirmation of a payment, not your card number.",
    ],
  },
  {
    title: "Storage and security",
    paragraphs: [
      "Passwords are stored as salted hashes, never in plain text. Sessions live on the server and can be revoked. Access to the database is restricted to the services that need it.",
      "No system is perfect: if a breach affects your data, we will tell you what happened and what to do next.",
    ],
  },
  {
    title: "Your choices",
    paragraphs: [
      "You can edit your profile details at any time from settings, including removing your profile picture. You can ask support to delete your account, which removes your personal record and dissociates content you must keep for legal reasons, such as completed purchases.",
      "Questions about this policy go to the support address in your account settings.",
    ],
  },
  {
    title: "Cookies",
    paragraphs: [
      "Elysian keeps your session in local storage so you stay signed in across reloads. Signing out clears it. There are no third-party advertising cookies.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <p className="label pb-4">Legal</p>
          <h1 className="max-w-3xl font-display text-[clamp(2.1rem,4.4vw,3.4rem)] leading-[1.08] font-semibold text-ink">
            Privacy Policy
          </h1>
          <p className="mt-6 max-w-2xl text-[17px] leading-8 text-ink-muted">
            What Elysian collects, why we collect it, and the control you keep
            over your data.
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
              <p className="label pb-4">Your data</p>
              <h2 className="font-display text-[2rem] leading-tight font-semibold text-ink">
                Collected to teach you, nothing else.
              </h2>
              <p className="mt-4 text-[15px] leading-7 text-ink-muted">
                The signup step asks for your acceptance of this policy and
                records the date.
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

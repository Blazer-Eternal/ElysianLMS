"use client";

import { AuthPlate } from "./auth-plate";
import { ProfileCard } from "./profile-card";
import { CONFETTI } from "./tokens";
import type { StageFlow } from "./use-auth-stage";

/**
 * The stage panel: the editorial plate as one continuous backdrop for
 * both halves, the marketing headline on the log-in side, the
 * live-preview caption on the sign-up side, and the account card in the
 * middle. Deliberately carries no platform numbers, no prices and no
 * catalog inventory: the panel sells the craft, the card sells the
 * account.
 */

export function Panel({ flow }: { flow: StageFlow }) {
  const { mode, finale, finaleUser, values, role, openDashboard } = flow;

  const first = finaleUser?.name.trim().split(/\s+/)[0] ?? "";
  // A teaching intent reads as an application until an admin approves;
  // a login always shows the account's real role.
  const applicant = mode === "signup" && role === "teacher";
  const cardRole =
    finale === "login" && finaleUser ? finaleUser.role : mode === "signup" ? role : "student";

  return (
    <div data-part="panel" className="su-panel">
      {/* the plate: one still life, present in every mode */}
      <div className="su-plate" aria-hidden>
        <AuthPlate />
      </div>

      {/* the live account card */}
      <ProfileCard
        name={finaleUser?.name ?? values.name}
        email={finaleUser?.email ?? values.email}
        role={cardRole}
        applicant={applicant}
        finale={finale}
        onOpen={openDashboard}
      />

      {/* log in: what Elysian is, in words */}
      <div data-layer="login" className="su-layer su-layer--login">
        <h2 data-rise className="su-panel__headline">
          Courses with a spine.
          <br />
          Progress that does not lie.
        </h2>
        <p data-rise className="su-panel__caption">
          Sign in and the page opens exactly where you stopped reading.
        </p>
      </div>

      {/* sign up: the card is the proof */}
      <div data-layer="signup" className="su-layer su-layer--signup">
        <span data-rise className="su-chip">
          <span className="su-live-dot" aria-hidden />
          Live preview
        </span>
        <p data-rise className="su-panel__caption">
          {applicant
            ? "Your account and teaching application build as you type."
            : "Your account builds as you type."}
        </p>
      </div>

      {/* the finale's headline */}
      <div data-layer="done" className="su-layer su-layer--done">
        <h2 data-rise className="su-panel__headline">
          {finale === "signup"
            ? applicant
              ? `Application sent, ${first}.`
              : `Welcome to Elysian, ${first}.`
            : `Welcome back, ${first}.`}
        </h2>
        <p data-rise className="su-panel__caption">
          {finale === "signup"
            ? applicant
              ? "Our team is reviewing it. Follow every step from the Teach page."
              : "Your first course is waiting in the catalog."
            : "Your courses are exactly where you left them."}
        </p>
      </div>

      {/* one burst, seeded so it lands the same every time */}
      <div data-part="confetti" className="su-confetti" aria-hidden>
        {Array.from({ length: 46 }, (_, i) => (
          <span
            key={i}
            style={{
              background: CONFETTI[i % CONFETTI.length],
              width: 5 + ((i * 7) % 8),
              height: 7 + ((i * 5) % 10),
              borderRadius: i % 3 === 0 ? "999px" : "2px",
            }}
          />
        ))}
      </div>
    </div>
  );
}

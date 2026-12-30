"use client";

import { useEffect, useLayoutEffect, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { safeInternalPath } from "@/lib/utils";
import { COL_W, COL_X, PAGE_H, PAGE_W } from "./layout";
import { enterPage, placeDone, placePanel } from "./choreography";
import { Panel } from "./panel";
import { DrawCheck, Field, Logo, ModeSwitch, PasswordEye, PrimaryButton, RoleSegment, AreaField, Stepper } from "./parts";
import { CONFETTI, spring } from "./tokens";
import { STEP_LABELS, stepsFor, useAuthStage, WIDE, type FieldId, type Mode, type StageFlow } from "./use-auth-stage";

/**
 * The auth stage: a 1200×742 theatre that scales to fit any viewport on
 * desktop (the panel sweeps between the halves, the finale takes the
 * page) and collapses into a single animated card on narrow screens.
 * Both layouts share the same fields, the same state machine and the
 * same gsap beats — only the staging differs.
 */

/** Layout effect that stays quiet during SSR (server picks useEffect). */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Step panels: constant per index so React never fights gsap's inline styles. */
const STEP_STYLES: CSSProperties[] = [
  { visibility: "visible", opacity: 1 },
  { visibility: "hidden", opacity: 0 },
  { visibility: "hidden", opacity: 0 },
];

const prefersReduce = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- viewport subscription -------------------------------------------------------------------------- */

function subscribeResize(cb: () => void) {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
}
const readScale = () => Math.min(1, (window.innerWidth - 48) / PAGE_W, (window.innerHeight - 48) / PAGE_H);
const readScaleServer = () => 1;

/** Scales the 1200×742 stage down to fit — never up. */
function useStageScale() {
  return useSyncExternalStore(subscribeResize, readScale, readScaleServer);
}

function subscribeWide(cb: () => void) {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const readWide = () => window.matchMedia(WIDE).matches;
const readWideServer = () => true; // desktop-first during SSR

function useIsWide() {
  return useSyncExternalStore(subscribeWide, readWide, readWideServer);
}

/* ---- log in form ------------------------------------------------------------------------------------- */

function LoginForm({
  flow,
  notice,
  brand,
  inactive,
}: {
  flow: StageFlow;
  notice: string;
  brand: boolean;
  inactive: boolean;
}) {
  const { values, errors, alert, busy, focus, finale, mode, showPassword, setAlert, setValue, setFocus, next, toggle, toggleShowPassword } = flow;

  const field = {
    focused: (id: FieldId) => focus === id,
    finale: finale !== null,
    onFocus: setFocus,
    onBlur: (id: FieldId) => setFocus((f) => (f === id ? null : f)),
    onChange: setValue,
    onSubmit: next,
  };

  return (
    <form
      data-form="login"
      className="su-form"
      noValidate
      inert={inactive}
      onSubmit={(e) => {
        e.preventDefault();
        next();
      }}
    >
      {brand ? (
        <div data-rise className="su-form__brand">
          <Logo />
        </div>
      ) : null}

      <div data-rise className="su-form__switch">
        <ModeSwitch mode={mode} onChange={toggle} />
      </div>

      <div data-rise className="su-form__head">
        <h1 className="su-form__title">Welcome back</h1>
        <p className="su-form__sub">Your email and password. Sessions last seven days.</p>
      </div>

      {notice ? (
        <div data-rise className="su-notice" role="status">
          {notice}
        </div>
      ) : null}

      {alert ? (
        <motion.div className="su-alert" role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
          {alert}
          <button type="button" className="su-alert__x" aria-label="Dismiss" onClick={() => setAlert("")}>
            ×
          </button>
        </motion.div>
      ) : null}

      <div data-rise className="su-form__fields">
        <Field
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={values.loginEmail}
          error={errors["login-email"]}
          {...field}
          focused={field.focused("login-email")}
        />
        <Field
          id="login-password"
          label="Password"
          secret={!showPassword}
          autoComplete="current-password"
          value={values.loginPassword}
          error={errors["login-password"]}
          right={<PasswordEye show={showPassword} onToggle={toggleShowPassword} />}
          {...field}
          focused={field.focused("login-password")}
        />
      </div>

      <div data-rise className="su-form__aside">
        <Link href="/forgot-password" className="su-link">
          Forgot password?
        </Link>
      </div>

      <div data-rise>
        <PrimaryButton type="submit" label="Log in" busy={busy === "submitting"} done={busy === "done"} />
      </div>

      <div data-rise className="su-form__foot">
        New to Elysian?{" "}
        <button type="button" className="su-link" onClick={() => toggle("signup")}>
          Create an account
        </button>
        <span className="su-form__sep" aria-hidden>
          ·
        </span>
        <Link href="/#faq" className="su-link">
          Help
        </Link>
      </div>
    </form>
  );
}

/* ---- sign up form ------------------------------------------------------------------------------------ */

function SignupForm({ flow, brand, inactive }: { flow: StageFlow; brand: boolean; inactive: boolean }) {
  const { values, errors, alert, busy, focus, finale, mode, step, consent, showPassword, setAlert, setValue, setFocus, setConsent, next, toggle, toggleShowPassword } = flow;

  const field = {
    focused: (id: FieldId) => focus === id,
    finale: finale !== null,
    onFocus: setFocus,
    onBlur: (id: FieldId) => setFocus((f) => (f === id ? null : f)),
    onChange: setValue,
    onSubmit: next,
  };

  return (
    <form
      data-form="signup"
      className="su-form"
      noValidate
      inert={inactive}
      onSubmit={(e) => {
        e.preventDefault();
        next();
      }}
    >
      {brand ? (
        <div data-rise className="su-form__brand">
          <Logo />
        </div>
      ) : null}

      <div data-rise className="su-form__switch">
        <ModeSwitch mode={mode} onChange={toggle} />
      </div>

      <div data-rise className="su-stepper">
        <Stepper index={STEPS.indexOf(step)} labels={STEP_LABELS} />
        <p className="su-step-note">{step === "details" ? "Step 1 of 2" : "Last step"}</p>
      </div>

      <div data-step="details" style={STEP_STYLES[0]}>
        <div data-rise className="su-form__head">
          <h1 className="su-form__title">Create your account</h1>
          <p className="su-form__sub">Join the learners already studying on Elysian.</p>
        </div>

        <div data-rise className="su-form__fields">
          <Field id="name" label="Full name" autoComplete="name" value={values.name} error={errors.name} {...field} focused={field.focused("name")} />
          <Field id="email" label="Email" type="email" autoComplete="email" value={values.email} error={errors.email} {...field} focused={field.focused("email")} />
        </div>

        <div data-rise className="su-note">
          One minute, no card required. Free courses open instantly.
        </div>
      </div>

      <div data-step="password" style={STEP_STYLES[1]}>
        <div data-rise className="su-form__head">
          <h1 className="su-form__title">Choose a password</h1>
          <p className="su-form__sub">At least eight characters, with a letter and a number.</p>
        </div>

        <div data-rise className="su-form__fields">
          <Field
            id="password"
            label="Password"
            secret={!showPassword}
            autoComplete="new-password"
            value={values.password}
            error={errors.password}
            right={<PasswordEye show={showPassword} onToggle={toggleShowPassword} />}
            {...field}
            focused={field.focused("password")}
          />
          <Field
            id="confirm"
            label="Confirm password"
            secret={!showPassword}
            autoComplete="new-password"
            value={values.confirm}
            error={errors.confirm}
            right={<PasswordEye show={showPassword} onToggle={toggleShowPassword} />}
            {...field}
            focused={field.focused("confirm")}
          />
        </div>

        <div data-rise className="su-consent">
          <div data-part="field-terms" data-error={errors.terms ? "" : undefined}>
            <label className="su-consent__row">
              <input
                type="checkbox"
                checked={consent.terms}
                onChange={(e) => setConsent("terms", e.target.checked)}
              />
              <span>
                I agree to the{" "}
                <Link href="/terms" className="su-link">
                  Terms &amp; Conditions
                </Link>
              </span>
            </label>
            {errors.terms ? <p className="su-consent__err">{errors.terms}</p> : null}
          </div>
          <div data-part="field-privacy" data-error={errors.privacy ? "" : undefined}>
            <label className="su-consent__row">
              <input
                type="checkbox"
                checked={consent.privacy}
                onChange={(e) => setConsent("privacy", e.target.checked)}
              />
              <span>
                I have read the{" "}
                <Link href="/privacy" className="su-link">
                  Privacy Policy
                </Link>
              </span>
            </label>
            {errors.privacy ? <p className="su-consent__err">{errors.privacy}</p> : null}
          </div>
        </div>

        <div data-rise className="su-note">
          New accounts start as students. Instructors apply separately and are
          approved by our team.
        </div>
      </div>

      {alert ? (
        <motion.div className="su-alert" role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
          {alert}
          <button type="button" className="su-alert__x" aria-label="Dismiss" onClick={() => setAlert("")}>
            ×
          </button>
        </motion.div>
      ) : null}

      <div data-rise>
        <PrimaryButton
          type="submit"
          label={step === "details" ? "Continue" : "Create account"}
          busy={busy === "submitting"}
          done={busy === "done"}
        />
      </div>

      <div data-rise className="su-form__foot">
        Already have an account?{" "}
        <button type="button" className="su-link" onClick={() => toggle("login")}>
          Sign in
        </button>
      </div>
    </form>
  );
}

/* ---- wide stage -------------------------------------------------------------------------------------- */

function WideStage({ flow, notice }: { flow: StageFlow; notice: string }) {
  const scale = useStageScale();
  const { rootRef, mode, finale } = flow;

  // Assemble before the first paint; if the stage mounts mid-finale,
  // snap straight to the takeover's end state instead.
  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (finale) {
      placeDone(root);
      return;
    }
    placePanel(root, mode);
    enterPage(root, mode, prefersReduce());
  }, []);

  const loginInactive = finale !== null || mode !== "login";
  const signupInactive = finale !== null || mode !== "signup";

  return (
    <div className="su-frame" style={{ width: PAGE_W * scale, height: PAGE_H * scale }}>
      <div ref={rootRef} className="su-stage" style={{ width: PAGE_W, height: PAGE_H, transform: `scale(${scale})` }}>
        <Panel flow={flow} />

        <div className="su-col" style={{ left: COL_X.login, width: COL_W }}>
          <LoginForm flow={flow} notice={notice} brand inactive={loginInactive} />
        </div>
        <div className="su-col" style={{ left: COL_X.signup, width: COL_W }}>
          <SignupForm flow={flow} brand inactive={signupInactive} />
        </div>
      </div>
    </div>
  );
}

/* ---- narrow stage ------------------------------------------------------------------------------------ */

function NarrowStage({ flow, notice }: { flow: StageFlow; notice: string }) {
  const { rootRef, mode, finale } = flow;

  useIsoLayoutEffect(() => {
    if (!flow.finale) flow.rise(flow.mode);
  }, []);

  return (
    <div ref={rootRef} className="su-narrow-wrap">
      <div className="su-narrow">
        <div className="su-narrow__brand">
          <Logo />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12, transition: { duration: 0.16 } }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {mode === "login" ? (
              <LoginForm flow={flow} notice={notice} brand={false} inactive={finale !== null} />
            ) : (
              <SignupForm flow={flow} brand={false} inactive={finale !== null} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>{finale ? <NarrowFinale key="finale" flow={flow} /> : null}</AnimatePresence>
    </div>
  );
}

/* ---- narrow finale ----------------------------------------------------------------------------------- */

function NarrowFinale({ flow }: { flow: StageFlow }) {
  const { finale, finaleUser, openDashboard } = flow;
  const first = finaleUser?.name.trim().split(/\s+/)[0] ?? "";
  const joined = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <motion.div className="su-finale" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      <motion.div className="su-finale__card" initial={{ scale: 0.92, y: 18 }} animate={{ scale: 1, y: 0 }} transition={spring.morph}>
        <span className="su-finale__badge">
          <DrawCheck size={22} width={3} />
        </span>

        <h2 className="su-finale__title">
          {finale === "signup" ? `Welcome to Elysian, ${first}.` : `Welcome back, ${first}.`}
        </h2>
        <p className="su-finale__sub">
          {finale === "signup" ? "Your first course is waiting in the catalog." : "Your courses are exactly where you left them."}
        </p>

        <div className="flex w-full gap-2">
          <button type="button" className="su-btn flex-1" onClick={openDashboard}>
            Open your dashboard
          </button>
          <Link href="/courses" className="su-btn-ghost">
            Browse courses
          </Link>
        </div>

        <p className="su-card__meta">
          {finale === "login"
            ? "Signed in just now · sessions last seven days"
            : `Joined ${joined} · ${finaleUser?.email ?? ""}`}
        </p>
      </motion.div>

      {/* one CSS burst — no gsap here, the overlay owns its motion */}
      <div className="su-finale-confetti" aria-hidden>
        {Array.from({ length: 34 }, (_, i) => {
          const angle = -Math.PI * (0.15 + ((i * 37) % 70) / 100);
          const dist = 140 + ((i * 53) % 170);
          const style = {
            background: CONFETTI[i % CONFETTI.length],
            width: 6 + ((i * 7) % 7),
            height: 8 + ((i * 5) % 9),
            borderRadius: i % 3 === 0 ? "999px" : "2px",
            "--dx": `${(Math.cos(angle) * dist).toFixed(0)}px`,
            "--dy": `${(Math.sin(angle) * dist).toFixed(0)}px`,
            "--rot": `${((i * 97) % 720) - 360}deg`,
            "--fall": `${1.1 + ((i * 13) % 9) / 10}s`,
            animationDelay: `${((i * 17) % 40) / 100}s`,
          } as CSSProperties;
          return <span key={i} style={style} />;
        })}
      </div>
    </motion.div>
  );
}

/* ---- the stage --------------------------------------------------------------------------------------- */

export function AuthStage({ initialMode }: { initialMode: Mode }) {
  const params = useSearchParams();
  const next = safeInternalPath(params.get("next"));
  const notice =
    params.get("registered") === "1"
      ? "Account created. Sign in to continue."
      : params.get("reset") === "1"
        ? "Password updated. Sign in with your new password."
        : "";

  const flow = useAuthStage({ initialMode, next });
  const isWide = useIsWide();

  return (
    <MotionConfig reducedMotion="user">
      <div className="su-page">
        <span className="sr-only" role="status" aria-live="polite">
          {flow.announce}
        </span>
        {isWide ? <WideStage flow={flow} notice={notice} /> : <NarrowStage flow={flow} notice={notice} />}
      </div>
    </MotionConfig>
  );
}

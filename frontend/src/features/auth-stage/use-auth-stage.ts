"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useAuth } from "@/features/auth/auth-provider";
import { ApiError } from "@/types/api";
import { safeInternalPath } from "@/lib/utils";
import { shake, slidePanel, stepChange, takeover } from "./choreography";


/* ---- types ------------------------------------------------------------------------------------------ */

export type Mode = "login" | "signup";
export type Step = "details" | "password";
export type FieldId =
  | "name"
  | "email"
  | "password"
  | "confirm"
  | "login-email"
  | "login-password";
export type Finale = "login" | "signup" | null;
export type Busy = "idle" | "submitting" | "done";

export interface FinaleUser {
  name: string;
  email: string;
  role: string;
}

export const STEPS: Step[] = ["details", "password"];
export const STEP_LABELS = ["Details", "Password"];
export const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ConsentKey = "terms" | "privacy";
type ErrorKey = FieldId | ConsentKey;
type Errors = Partial<Record<ErrorKey, string>>;

interface StageOptions {
  initialMode: Mode;
  /** Where to land after signing in (`?next=`). */
  next?: string | null;
}

const wait = (seconds: number) => new Promise<void>((resolve) => setTimeout(resolve, seconds * 1000));

/* ---- validation ------------------------------------------------------------------------------------- */

function validateCredentials(email: string, password: string): Errors {
  const errors: Errors = {};
  if (!EMAIL_RULE.test(email.trim())) errors["login-email"] = "Enter a valid email address";
  if (!password) errors["login-password"] = "Password is required";
  return errors;
}

function validateDetails(name: string, email: string): Errors {
  const errors: Errors = {};
  if (!name.trim()) errors.name = "Enter your name";
  if (!EMAIL_RULE.test(email.trim())) errors.email = "Enter a valid email address";
  return errors;
}

function validatePasswordStep(
  password: string,
  confirm: string,
  terms: boolean,
  privacy: boolean
): Errors {
  const errors: Errors = {};
  if (password.length < 8) errors.password = "Eight characters or more";
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
    errors.password = "Use at least one letter and one number";
  if (confirm !== password) errors.confirm = "Passwords do not match";
  if (!terms) errors.terms = "Accept the Terms & Conditions";
  if (!privacy) errors.privacy = "Accept the Privacy Policy";
  return errors;
}

/** Validation order for the password step's first visible error. */
const PASSWORD_STEP_ORDER: ErrorKey[] = ["password", "confirm", "terms", "privacy"];

/* ---- the hook --------------------------------------------------------------------------------------- */

/** Layout effect that stays quiet during SSR (server picks useEffect). */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export const WIDE = "(min-width: 960px)";
export const isWideNow = () => window.matchMedia(WIDE).matches;
/** The OS motion preference, read at call time (handlers and effects). */
const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The auth stage's brain. Everything visual — the panel sweep, the step
 * slides, the field shakes, the finale takeover — is driven from here in
 * answer to a state change, so the choreography and the form logic can
 * never drift apart.
 */
export function useAuthStage({ initialMode, next: nextPath }: StageOptions) {
  const router = useRouter();
  const { login, register, status, user } = useAuth();

  const rootRef = useRef<HTMLDivElement>(null);
  /** True once THIS stage started the session: its finale must play out
   *  instead of being bounced by the authenticated-visitor redirect. */
  const stageFlow = useRef(false);

  const [mode, setMode] = useState<Mode>(initialMode);
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [alert, setAlert] = useState("");
  const [focus, setFocus] = useState<FieldId | null>(null);
  const [finale, setFinale] = useState<Finale>(null);
  const [finaleUser, setFinaleUser] = useState<FinaleUser | null>(null);
  const [busy, setBusy] = useState<Busy>("idle");
  const [announce, setAnnounce] = useState("");

  /* -- narrow layout: the visible form's rows rise into place -- */
  const riseFormRows = useCallback((m: Mode) => {
    const root = rootRef.current;
    if (!root) return;
    const form = root.querySelector<HTMLElement>(`[data-form="${m}"]`);
    if (!form) return;
    const rows = Array.from(form.querySelectorAll<HTMLElement>("[data-rise]"));
    if (!rows.length) return;
    gsap.killTweensOf(rows);
    gsap.fromTo(
      rows,
      { opacity: 0, y: 14 },
      {
        opacity: 1,
        y: 0,
        duration: reduced() ? 0.01 : 0.5,
        ease: "power3.out",
        stagger: reduced() ? 0 : 0.04,
        overwrite: true,
      }
    );
  }, []);

  /* -- narrow mode change: the incoming form's rows rise (the wide stage sweeps instead) -- */
  const firstRise = useRef(true);
  useIsoLayoutEffect(() => {
    if (firstRise.current) {
      firstRise.current = false;
      return;
    }
    if (finale || isWideNow()) return;
    riseFormRows(mode);
  }, [mode, finale, riseFormRows]);

  /* -- the finale: panel takes the page, the card becomes the account card -- */
  useEffect(() => {
    if (!finale) return;
    const root = rootRef.current;
    if (!root) return;
    setFocus(null);
    setErrors({});
    setAlert("");
    const tl = takeover(root, { particles: true, reduce: reduced() });
    return () => {
      tl.kill();
    };
  }, [finale]);

  /* -- helpers --------------------------------------------------------------------------------------- */

  const fail = useCallback((id: ErrorKey, message: string) => {
    setErrors((prev) => ({ ...prev, [id]: message }));
    setAnnounce(message);
    const root = rootRef.current;
    const field = root?.querySelector<HTMLElement>(`[data-part="field-${id}"]`);
    if (field) shake(field, reduced());
  }, []);

  const clearFieldError = useCallback((id: FieldId) => {
    setErrors((prev) => (prev[id] ? { ...prev, [id]: undefined } : prev));
  }, []);

  const setValue = useCallback(
    (id: FieldId, value: string) => {
      clearFieldError(id);
      switch (id) {
        case "name":
          setName(value);
          break;
        case "email":
          setEmail(value);
          break;
        case "password":
          setPassword(value);
          break;
        case "confirm":
          setConfirm(value);
          break;
        case "login-email":
          setLoginEmail(value);
          break;
        case "login-password":
          setLoginPassword(value);
          break;
      }
    },
    [clearFieldError]
  );

  const goStep = useCallback(
    (to: Step) => {
      if (to === step) return;
      const root = rootRef.current;
      if (root) stepChange(root, step, to, reduced());
      setStep(to);
      setErrors({});
      setAlert("");
      setAnnounce(`Step ${STEPS.indexOf(to) + 1} of ${STEPS.length}: ${to === "details" ? "Details" : "Password"}`);
    },
    [step]
  );

  /** Log in ⇄ Sign up: the panel sweeps across the stage (wide) or the card crossfades (narrow). */
  const toggle = useCallback(
    (nextMode: Mode) => {
      if (nextMode === mode || busy !== "idle" || finale) return;
      const root = rootRef.current;
      if (root && isWideNow()) {
        slidePanel(root, nextMode, reduced());
      }
      setMode(nextMode);
      setStep("details");
      setErrors({});
      setAlert("");
      setFocus(null);
      setAnnounce(nextMode === "login" ? "Log in" : "Create an account");
    },
    [mode, busy, finale]
  );

  /** Re-assemble after a breakpoint crossing is unnecessary: the wide and
   * narrow stages are separate components, so crossing remounts them and
   * their own entrance effects replay. `rise` is exposed for the narrow
   * stage's mount. */

  const toggleShowPassword = useCallback(() => setShowPassword((s) => !s), []);

  /** Terms & Privacy checkboxes: clearing their error the moment they're ticked. */
  const setConsent = useCallback((key: ConsentKey, value: boolean) => {
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
    if (key === "terms") setTerms(value);
    else setPrivacy(value);
  }, []);

  const openDashboard = useCallback(() => {
    const role = finaleUser?.role;
    const dest = safeInternalPath(nextPath) ?? (role === "student" ? "/home" : "/dashboard");
    router.replace(dest);
  }, [finaleUser, nextPath, router]);

  /* -- already signed in: the stage isn't for you --------------------------------
   * Arriving at /login or /register with a live session bounces straight to
   * `?next=` (or the role dashboard), so a second account can never be signed
   * in over the first one without an explicit sign-out. Skipped when this
   * stage started the session itself — that flow earns its finale. */
  useEffect(() => {
    if (finale || status !== "authenticated" || stageFlow.current) return;
    const dest = safeInternalPath(nextPath) ?? (user?.role === "student" ? "/home" : "/dashboard");
    router.replace(dest);
  }, [finale, status, user, nextPath, router]);

  /* -- the celebration has its moment, then the stage walks you to the dashboard -- */
  useEffect(() => {
    if (!finale) return;
    const timer = window.setTimeout(() => openDashboard(), 3200);
    return () => window.clearTimeout(timer);
  }, [finale, openDashboard]);

  /** Server rejection → the right field (or one alert). */
  const applyLoginError = useCallback((error: unknown): void => {
    if (error instanceof ApiError) {
      if (error.isRateLimited) {
        setAlert("Too many attempts. Wait a moment, then try again.");
        return;
      }
      if (error.status === 401 || error.status === 404) {
        setAlert("Email or password is incorrect.");
        fail("login-password", "Check this password");
        return;
      }
      if (error.status === 403) {
        setAlert(error.message);
        return;
      }
      const fields = error.fieldErrors;
      if (fields.email) {
        fail("login-email", fields.email);
        return;
      }
      if (fields.password) {
        fail("login-password", fields.password);
        return;
      }
      setAlert(error.message);
      return;
    }
    setAlert("Could not reach the server. Check your connection and try again.");
  }, [fail]);

  const finish = useCallback((via: Exclude<Finale, null>, user: FinaleUser) => {
    setFinaleUser(user);
    setAnnounce(via === "login" ? "Signed in" : "Account created and signed in");
    setFinale(via); // kicks off the takeover
  }, []);

  /* -- submissions ----------------------------------------------------------------------------------- */

  const submitLogin = useCallback(async () => {
    if (busy !== "idle") return;
    const found = validateCredentials(loginEmail, loginPassword);
    if (Object.keys(found).length) {
      const first = (found["login-email"] ? "login-email" : "login-password") as FieldId;
      fail(first, found[first]!);
      return;
    }
    setBusy("submitting");
    setAlert("");
    try {
      stageFlow.current = true;
      const session = await login(loginEmail.trim(), loginPassword);
      setBusy("done");
      await wait(0.35);
      finish("login", session.user);
    } catch (error) {
      stageFlow.current = false;
      setBusy("idle");
      applyLoginError(error);
    }
  }, [busy, loginEmail, loginPassword, login, fail, finish, applyLoginError]);

  const submitSignup = useCallback(async () => {
    if (busy !== "idle") return;
    if (step === "details") {
      const found = validateDetails(name, email);
      if (Object.keys(found).length) {
        fail((found.name ? "name" : "email") as FieldId, found[found.name ? "name" : "email"]!);
        return;
      }
      goStep("password");
      return;
    }
    const found = validatePasswordStep(password, confirm, terms, privacy);
    const first = PASSWORD_STEP_ORDER.find((key) => found[key]);
    if (first) {
      fail(first, found[first]!);
      return;
    }
    setBusy("submitting");
    setAlert("");
    try {
      await register({ name: name.trim(), email: email.trim(), password, termsAccepted: true });
    } catch (error) {
      setBusy("idle");
      if (error instanceof ApiError) {
        if (error.isRateLimited) {
          setAlert("Too many attempts. Wait a moment, then try again.");
          return;
        }
        const fields = error.fieldErrors;
        if (fields.name) return fail("name", fields.name);
        if (fields.email) return fail("email", fields.email);
        if (fields.password) return fail("password", fields.password);
        setAlert(error.message || "Could not create the account.");
        return;
      }
      setAlert("Could not reach the server. Check your connection and try again.");
      return;
    }
    // The account exists: sign straight in so the stage can finish on the
    // real session instead of a dead end.
    try {
      stageFlow.current = true;
      const session = await login(email.trim(), password);
      setBusy("done");
      await wait(0.35);
      finish("signup", session.user);
    } catch {
      stageFlow.current = false;
      // Session failed for an unexpected reason: the account is safe, so
      // hand off to the login page with its confirmation notice.
      router.replace("/login?registered=1");
    }
  }, [busy, step, name, email, password, confirm, terms, privacy, register, login, fail, goStep, finish, router]);

  /** Enter in any field, or the primary button. */
  const next = useCallback(() => {
    if (finale) return;
    if (mode === "login") void submitLogin();
    else void submitSignup();
  }, [finale, mode, submitLogin, submitSignup]);

  return {
    rootRef,
    mode,
    step,
    values: { name, email, password, confirm, loginEmail, loginPassword },
    consent: { terms, privacy },
    showPassword,
    errors,
    alert,
    focus,
    finale,
    finaleUser,
    busy,
    announce,
    setAlert,
    setValue,
    setFocus,
    setConsent,
    fail,
    goStep,
    toggle,
    next,
    toggleShowPassword,
    rise: riseFormRows,
    openDashboard,
  };
}

export type StageFlow = ReturnType<typeof useAuthStage>;

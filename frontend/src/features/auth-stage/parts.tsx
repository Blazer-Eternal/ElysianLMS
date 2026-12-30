"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Icon } from "@/components/ui/icon";
import { spring } from "./tokens";
import type { FieldId, Mode } from "./use-auth-stage";

const swap = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10, transition: { duration: 0.15, delay: 0 } },
  transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const },
};

/* ---- brand ------------------------------------------------------------------------------------ */

/** The Elysian lockup: the pine monogram disc + the wordmark. */
export function Logo() {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5">
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-md bg-pine font-display text-lg leading-none font-semibold text-paper transition-transform duration-150 group-hover:-translate-y-0.5"
      >
        E
      </span>
      <span className="font-display text-xl font-semibold tracking-tight text-ink">Elysian</span>
    </Link>
  );
}

/** Text that rolls when it changes (crisp, no blur). */
export function RollText({ text, className, style }: { text: string; className?: string; style?: CSSProperties }) {
  return (
    <span className={`relative block overflow-hidden ${className ?? ""}`} style={style}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          className="block whitespace-nowrap"
          initial={{ y: "90%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-90%", opacity: 0, transition: { duration: 0.18, delay: 0 } }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Spinner({ size = 18, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
      aria-hidden
    >
      <circle cx="12" cy="12" r="9" stroke={color} strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke={color} strokeWidth="3" strokeLinecap="round" />
    </motion.svg>
  );
}

/** A check mark that draws itself in. */
export function DrawCheck({ size = 16, color = "currentColor", width = 3, delay = 0.05 }: { size?: number; color?: string; width?: number; delay?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <motion.path
        d="M5 12.5l4.5 4.5L19 7.5"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.42, delay, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  );
}

/* ---- log in / sign up switch ------------------------------------------------------------------------ */

export function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  const opts: { id: Mode; label: string }[] = [
    { id: "login", label: "Log in" },
    { id: "signup", label: "Sign up" },
  ];
  return (
    <div className="su-switch" role="tablist" aria-label="Log in or sign up">
      <motion.span className="su-switch__pill" initial={false} animate={{ x: mode === "login" ? 0 : "100%" }} transition={spring.snappy} />
      {opts.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={mode === o.id}
          className="su-switch__opt"
          style={{ color: mode === o.id ? "var(--ink)" : "var(--ink-3)" }}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---- text field ------------------------------------------------------------------------------------- */

export interface FieldProps {
  id: FieldId;
  label: string;
  value: string;
  type?: string;
  secret?: boolean;
  autoComplete?: string;
  error?: string;
  focused: boolean;
  finale: boolean;
  right?: ReactNode;
  onFocus: (id: FieldId) => void;
  onBlur: (id: FieldId) => void;
  onChange: (id: FieldId, value: string) => void;
  onSubmit: () => void;
}

/**
 * Floating-label field. The text is the real input's; the caret is drawn
 * by us (a mirror span sizes it), so it can glide between characters.
 */
export function Field({ id, label, value, type = "text", secret, autoComplete, error, focused: focusedProp, finale, right, onFocus, onBlur, onChange, onSubmit }: FieldProps) {
  const focused = focusedProp && !finale;
  const up = focused || value.length > 0;
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div
      className="su-field"
      data-part={`field-${id}`}
      data-focus={focused ? "" : undefined}
      data-error={error ? "" : undefined}
      onPointerDown={() => {
        onFocus(id);
        requestAnimationFrame(() => inputRef.current?.focus());
      }}
    >
      <motion.label
        htmlFor={`su-${id}`}
        className="su-field__label"
        initial={false}
        animate={{
          y: up ? -16 : 0,
          scale: up ? 0.78 : 1,
          color: error ? "var(--bad)" : focused ? "var(--accent)" : "var(--ink-3)",
        }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={error ?? label} className="block whitespace-nowrap" {...swap}>
            {error ?? label}
          </motion.span>
        </AnimatePresence>
      </motion.label>
      <div className="su-field__line" style={{ opacity: up ? 1 : 0 }}>
        <span className="relative flex min-w-0 flex-1 items-center">
          <input
            ref={inputRef}
            id={`su-${id}`}
            type={secret ? "password" : type}
            value={value}
            autoComplete={autoComplete}
            spellCheck={false}
            className="su-field__input"
            onFocus={() => onFocus(id)}
            onBlur={() => onBlur(id)}
            onChange={(e) => onChange(id, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onSubmit();
              }
            }}
          />
          {/* caret: a mirror of the text pushes it to the end */}
          <span aria-hidden className="su-field__mirror" style={secret ? ({ WebkitTextSecurity: "disc" } as CSSProperties) : undefined}>
            <span style={{ visibility: "hidden" }}>{value}</span>
            {focused && <span className="su-caret" />}
          </span>
        </span>
      </div>
      {right && <div className="su-field__right">{right}</div>}
    </div>
  );
}

/** The show/hide toggle that lives in a password field's right slot. */
export function PasswordEye({ show, onToggle }: { show: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      className="su-icon-btn"
      aria-label={show ? "Hide password" : "Show password"}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onToggle}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={show ? "off" : "on"}
          className="flex"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.6, opacity: 0, transition: { duration: 0.1 } }}
          transition={spring.snappy}
        >
          <Icon name={show ? "eye-off" : "eye"} size={18} strokeWidth={2.1} />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

/* ---- role picker ------------------------------------------------------------------------------------- */

/** The signup intent switch. No admin option exists here by design:
 *  privileges are granted by review, never chosen at account creation. */
export function RoleSegment({
  role,
  onChange,
}: {
  role: "student" | "teacher";
  onChange: (role: "student" | "teacher") => void;
}) {
  const opts = [
    { id: "student" as const, label: "Learn", hint: "Student account", icon: "cap" as const },
    { id: "teacher" as const, label: "Teach", hint: "Apply to instruct", icon: "send" as const },
  ];
  return (
    <div className="su-role" role="radiogroup" aria-label="I am here to">
      {opts.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={role === o.id}
          data-on={role === o.id ? "" : undefined}
          className="su-role__opt"
          onClick={() => onChange(o.id)}
        >
          <span className="su-role__icon" aria-hidden>
            <Icon name={o.icon} size={15} strokeWidth={2.1} />
          </span>
          <span className="su-role__text">
            <strong>{o.label}</strong>
            <small>{o.hint}</small>
          </span>
        </button>
      ))}
    </div>
  );
}

/* ---- multiline field --------------------------------------------------------------------------------- */

export interface AreaFieldProps {
  id: FieldId;
  label: string;
  value: string;
  rows?: number;
  error?: string;
  optional?: boolean;
  focused: boolean;
  finale: boolean;
  onFocus: (id: FieldId) => void;
  onBlur: (id: FieldId) => void;
  onChange: (id: FieldId, value: string) => void;
}

/** A labelled textarea in the stage's field language: mono label above,
 *  the box takes the accent line on focus and clay on error. */
export function AreaField({
  id,
  label,
  value,
  rows = 3,
  error,
  optional,
  focused: focusedProp,
  finale,
  onFocus,
  onBlur,
  onChange,
}: AreaFieldProps) {
  const focused = focusedProp && !finale;
  return (
    <div
      className="su-field su-field--area"
      data-part={`field-${id}`}
      data-focus={focused ? "" : undefined}
      data-error={error ? "" : undefined}
    >
      <label htmlFor={`su-${id}`} className="su-field__static">
        <span className={error ? "text-clay" : undefined}>{error ?? label}</span>
        {optional && !error ? <span className="su-field__optional">optional</span> : null}
      </label>
      <textarea
        id={`su-${id}`}
        className="su-textarea"
        rows={rows}
        value={value}
        spellCheck={false}
        onFocus={() => onFocus(id)}
        onBlur={() => onBlur(id)}
        onChange={(e) => onChange(id, e.target.value)}
      />
    </div>
  );
}

/* ---- buttons ----------------------------------------------------------------------------------------- */

export function PrimaryButton({
  label,
  busy,
  done,
  onClick,
  icon,
  type = "submit",
}: {
  label: string;
  busy?: boolean;
  done?: boolean;
  onClick?: () => void;
  icon?: ReactNode;
  type?: "button" | "submit";
}) {
  const state = done ? "done" : busy ? "busy" : "idle";
  return (
    <motion.button type={type} className="su-btn" data-state={state} onClick={onClick} whileTap={{ scale: 0.97 }} whileHover={{ y: -1 }} aria-busy={busy}>
      <AnimatePresence mode="popLayout" initial={false}>
        {state === "busy" ? (
          <motion.span key="busy" className="flex items-center gap-2" {...swap}>
            <Spinner />
          </motion.span>
        ) : state === "done" ? (
          <motion.span key="done" className="flex items-center gap-2" {...swap}>
            <DrawCheck size={20} />
          </motion.span>
        ) : (
          <motion.span key={label} className="flex items-center gap-2" {...swap}>
            {label}
            {icon}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/* ---- stepper -------------------------------------------------------------------------------------------- */

export function Stepper({ index, labels }: { index: number; labels: string[] }) {
  return (
    <div className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(${labels.length}, 1fr)` }} aria-label={`Step ${Math.min(index + 1, labels.length)} of ${labels.length}`}>
      {labels.map((l, i) => {
        const done = index > i;
        const active = index === i;
        return (
          <div key={l}>
            <div className="su-step__track">
              <motion.span className="su-step__fill" initial={false} animate={{ scaleX: done ? 1 : active ? 0.42 : 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
            </div>
            <div className="mt-2 flex h-[18px] items-center gap-1.5 text-[12.5px]" style={{ color: done || active ? "var(--ink)" : "var(--ink-3)", fontWeight: active ? 650 : 550 }}>
              <AnimatePresence initial={false}>
                {done && (
                  <motion.span key="ok" className="su-step__ok" initial={{ scale: 0, width: 0 }} animate={{ scale: 1, width: 16 }} exit={{ scale: 0, width: 0 }} transition={spring.bouncy}>
                    <Icon name="check" size={10} strokeWidth={3.6} />
                  </motion.span>
                )}
              </AnimatePresence>
              {l}
            </div>
          </div>
        );
      })}
    </div>
  );
}

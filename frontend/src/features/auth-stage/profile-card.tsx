"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Icon } from "@/components/ui/icon";
import { initialsOf } from "@/lib/utils";
import { DrawCheck } from "./parts";
import { spring } from "./tokens";
import type { Finale } from "./use-auth-stage";

/**
 * The live account card. Before an account exists it previews what is
 * being typed (name, email, the student role, a Draft status); at the
 * finale it becomes the real account card: verified marks, Active
 * status, and the way into the app.
 */

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Text that catches up to itself: typing and deleting are instant, a
 * wholesale rewrite (paste) types itself out once. Snaps flat under
 * reduced motion. */
function Typed({ text, className }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(text);
  const shownRef = useRef(text);

  useEffect(() => {
    const current = shownRef.current;
    if (text === current) return;
    if (reduce || (current.length > 0 && (text.startsWith(current) || current.startsWith(text)))) {
      // ordinary typing or deleting: keep pace, no replay
      shownRef.current = text;
      setShown(text);
      return;
    }
    // a paste, a rewrite, or the account's real name arriving: type it out once
    let i = 0;
    shownRef.current = "";
    setShown("");
    const id = window.setInterval(() => {
      i += 1;
      shownRef.current = text.slice(0, i);
      setShown(shownRef.current);
      if (i >= text.length) window.clearInterval(id);
    }, 32);
    return () => window.clearInterval(id);
  }, [text, reduce]);

  return <span className={className}>{shown || "\u00A0"}</span>;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="su-card__stat">
      <span className="su-card__stat-label">{label}</span>
      <span className="su-card__stat-value">{value}</span>
    </div>
  );
}

export interface ProfileCardProps {
  name: string;
  email: string;
  /** The role the card displays: a login finale shows the account's real
   *  role; a signup shows the chosen intent. */
  role: string;
  /** True while the signup intent is teaching: the card reads as an
   *  application under review instead of a finished account. */
  applicant?: boolean;
  finale: Finale;
  onOpen: () => void;
}

export function ProfileCard({ name, email, role, applicant = false, finale, onOpen }: ProfileCardProps) {
  const typedName = name.trim();
  const initials = typedName ? initialsOf(typedName) : "";
  const shownEmail = email.trim();
  const joined = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const tag = !finale
    ? "Preview"
    : finale === "signup"
      ? applicant
        ? "Awaiting review"
        : "New account"
      : cap(role);
  const status = finale ? (applicant ? "In review" : "Active") : applicant ? "In review" : "Draft";

  return (
    <div data-part="card-wrap" className="su-card-wrap">
      <div className="su-card">
        {/* cover: one warm field, the avatar popping on top of it */}
        <div className={"su-card__cover" + (applicant ? " su-card__cover--review" : "")} aria-hidden>
          <motion.div
            key={initials || "placeholder"}
            className="su-card__avatar"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={spring.bouncy}
          >
            {initials ? (
              <span className="su-card__initials">{initials}</span>
            ) : (
              <Icon name="user" size={24} strokeWidth={1.8} />
            )}
          </motion.div>
        </div>

        <div className="su-card__body">
          {/* name */}
          <div className="su-card__name">
            {typedName ? (
              <Typed text={typedName} />
            ) : (
              <span className="su-skel" style={{ width: "54%" }} aria-hidden />
            )}
          </div>

          {/* role + verified mark */}
          <div className="su-card__line">
            <span>{applicant ? "Teacher applicant" : `${cap(role)} account`}</span>
            <AnimatePresence initial={false}>
              {finale && (
                <motion.span
                  key="verified"
                  className="su-card__badge"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={spring.bouncy}
                >
                  <DrawCheck size={9} width={3.6} delay={0.1} />
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* email + scope */}
          <div className="su-card__line su-card__line--muted">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={finale ? "check" : "lock"}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0, transition: { duration: 0.12 } }}
                transition={spring.snappy}
                className="flex"
              >
                <Icon name={finale ? "check" : "lock"} size={12} strokeWidth={2.4} />
              </motion.span>
            </AnimatePresence>
            <span className="truncate">{shownEmail || "your@email.com"}</span>
            <span className="su-card__dot" aria-hidden />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={finale ? "active" : "only"}
                initial={{ y: 6, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -6, opacity: 0, transition: { duration: 0.12 } }}
                transition={spring.snappy}
              >
                {finale ? "active" : "only you"}
              </motion.span>
            </AnimatePresence>
          </div>

          {/* the numbers */}
          <div className="su-card__stats" role="list">
            <Stat label="Role" value={applicant ? "Teacher" : cap(role)} />
            <Stat label="Session" value="7 days" />
            <Stat label="Status" value={status} />
          </div>

          <div className="su-card__foot">
            <span className="su-card__tag">{tag}</span>

            <AnimatePresence initial={false}>
              {finale && (
                <motion.div
                  key="finale-row"
                  className="su-card__actions"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex gap-2">
                    <button type="button" className="su-btn su-btn--sm flex-1" onClick={onOpen}>
                      Open your dashboard
                    </button>
                    <Link href="/courses" className="su-btn-ghost su-btn--sm">
                      Browse courses
                    </Link>
                  </div>
                  <p className="su-card__meta">
                    {finale === "login"
                      ? "Signed in just now · sessions last seven days"
                      : `Joined ${joined} · ${shownEmail}`}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* one solid light swipe — never a gradient */}
        <span data-part="sheen" className="su-card__sheen" aria-hidden />
      </div>
    </div>
  );
}

import gsap from "gsap";
import { INSET, PANEL_FULL_W, PANEL_LEFT, PANEL_W, POST_SPOTS } from "./layout";

/**
 * The stage choreography. Every beat answers a state change in
 * useAuthStage:
 *
 * 0.0–0.7   enterPage: fields and the course collage rise into place
 * 0.8–1.8   slidePanel: the stage panel slides across the page, stretching
 *           mid-way; it covers the outgoing form and uncovers the incoming
 *           one; cards glide from the collage to the corners; the live
 *           profile card fades up in the panel
 * typing    letters land on the card as they are typed (React, per char)
 * stepChange  each step slides out left and the next slides in; the stepper
 *           fills
 * shake     a rejected field rattles once
 * takeover  the panel grows over the whole page, the card moves to the
 *           middle and becomes the account card; work fans out around it,
 *           one confetti burst, one sheen
 *
 * All motion honours prefers-reduced-motion through the `reduce` flag:
 * timelines collapse to near-zero durations and the final state snaps in.
 */

type Mode = "login" | "signup";
const q = (root: ParentNode, s: string) => root.querySelector<HTMLElement>(s);
const qa = (root: ParentNode, s: string) => Array.from(root.querySelectorAll<HTMLElement>(s));

/** The card's move into the middle of the full-width panel (inner box coordinates). */
export const DONE_CARD = { dy: 0, scale: 1.08 };

function setPanel(panel: HTMLElement, center: number, width: number) {
  gsap.set(panel, { left: center - width / 2, width });
}
const centreOf = (m: Mode) => PANEL_LEFT[m] + PANEL_W / 2;

function postsTo(tl: gsap.core.Timeline, root: HTMLElement, layout: keyof typeof POST_SPOTS, at: number, duration: number, ease = "power3.inOut") {
  qa(root, "[data-post]").forEach((el, i) => {
    const s = POST_SPOTS[layout][i];
    if (!s) return;
    tl.to(el, { x: s.x, y: s.y, rotation: s.r, scale: s.s, opacity: s.o ?? 1, duration, ease }, at + i * 0.035);
  });
}

/** Snap the collage to a layout (mount, late-arriving catalog data). */
export function placePosts(root: HTMLElement, layout: keyof typeof POST_SPOTS) {
  qa(root, "[data-post]").forEach((el, i) => {
    const s = POST_SPOTS[layout][i];
    if (!s) return;
    gsap.killTweensOf(el);
    gsap.set(el, { xPercent: -50, yPercent: -50, x: s.x, y: s.y, rotation: s.r, scale: s.s, opacity: s.o ?? 1 });
  });
}

/** Snap to the finale state — used when the stage mounts after the
 * takeover has already happened (a breakpoint crossing mid-finale). */
export function placeDone(root: HTMLElement) {
  const panel = q(root, '[data-part="panel"]');
  if (panel) {
    gsap.killTweensOf(panel);
    setPanel(panel, INSET + PANEL_FULL_W / 2, PANEL_FULL_W);
  }
  const set = (s: string, vars: gsap.TweenVars) => {
    const els = qa(root, s);
    if (!els.length) return;
    gsap.killTweensOf(els);
    gsap.set(els, vars);
  };
  set('[data-layer="login"]', { autoAlpha: 0, x: 0 });
  set('[data-layer="signup"]', { autoAlpha: 0, x: 0 });
  set('[data-layer="done"]', { autoAlpha: 1, y: 0 });
  set('[data-part="card-wrap"]', { autoAlpha: 1, xPercent: -50, y: DONE_CARD.dy, scale: DONE_CARD.scale });
  set('[data-part="confetti"] > span', { opacity: 0 });
  placePosts(root, "done");
}

/** Snap everything to a mode (mount, restore, layout switch). */
export function placePanel(root: HTMLElement, mode: Mode, full = false) {
  const panel = q(root, '[data-part="panel"]');
  if (panel) {
    gsap.killTweensOf(panel);
    setPanel(panel, centreOf(mode), PANEL_W);
  }
  const set = (s: string, vars: gsap.TweenVars) => {
    const els = qa(root, s);
    if (!els.length) return;
    gsap.killTweensOf(els);
    gsap.set(els, vars);
  };
  // autoAlpha, not opacity: hidden layers must leave the tab order and
  // the accessibility tree (the done layer holds the finale buttons).
  set('[data-layer="login"]', { autoAlpha: mode === "login" ? 1 : 0, x: 0 });
  set('[data-layer="signup"]', { autoAlpha: mode === "signup" ? 1 : 0, x: 0 });
  set('[data-layer="done"]', { autoAlpha: 0, y: 0 });
  set('[data-part="card-wrap"]', { autoAlpha: mode === "signup" ? 1 : 0, xPercent: -50, y: 0, scale: 1 });
  placePosts(root, mode);
  if (full) {
    set("[data-rise]", { opacity: 1, y: 0, x: 0 });
    set("[data-step]", { visibility: "hidden", opacity: 0, x: 0 });
    set('[data-step="details"]', { visibility: "visible", opacity: 1, x: 0 });
    set('[data-part="confetti"] > span', { opacity: 0 });
    set('[data-part="sheen"]', { autoAlpha: 0 });
  }
}

/** The page assembles: the visible form's rows and the panel's content rise in. */
export function enterPage(root: HTMLElement, mode: Mode, reduce: boolean) {
  const tl = gsap.timeline();
  if (reduce) return tl;
  const form = qa(root, `[data-form="${mode}"] [data-rise]`);
  const art = qa(root, `[data-layer="${mode}"] [data-rise]`);
  tl.fromTo(form, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", stagger: 0.045, immediateRender: true }, 0.02);
  tl.fromTo(art, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.06, immediateRender: true }, 0.08);
  qa(root, "[data-post]").forEach((el, i) => {
    const s = POST_SPOTS[mode][i];
    tl.fromTo(
      el,
      { opacity: 0, y: s.y + 46, rotation: s.r - 6 },
      { opacity: s.o ?? 1, y: s.y, rotation: s.r, duration: 0.7, ease: "power3.out", immediateRender: true },
      0.05 + i * 0.07
    );
  });
  return tl;
}

/**
 * Log in ⇄ Sign up. The panel slides between the halves (stretching by up
 * to 170 px mid-way, so it reads as one liquid sweep), covering the
 * outgoing form and uncovering the incoming one.
 */
export function slidePanel(root: HTMLElement, to: Mode, reduce: boolean) {
  const from: Mode = to === "signup" ? "login" : "signup";
  const panel = q(root, '[data-part="panel"]');
  const tl = gsap.timeline();
  if (!panel) return tl;
  const dir = to === "signup" ? 1 : -1;
  const D = reduce ? 0.01 : 1.0;
  const c0 = centreOf(from);
  const c1 = centreOf(to);
  const proxy = { p: 0 };
  tl.to(proxy, { p: 1, duration: D, ease: "power3.inOut", onUpdate: () => setPanel(panel, c0 + (c1 - c0) * proxy.p, PANEL_W + 170 * Math.sin(Math.PI * proxy.p)) }, 0);
  if (reduce) {
    placePanel(root, to);
    return tl;
  }
  // what the panel says: out with the motion, in from behind it
  tl.to(q(root, `[data-layer="${from}"]`), { autoAlpha: 0, x: -dir * 46, duration: 0.42, ease: "power2.in" }, 0.08);
  tl.fromTo(q(root, `[data-layer="${to}"]`), { autoAlpha: 0, x: dir * 46 }, { autoAlpha: 1, x: 0, duration: 0.55, ease: "power3.out", immediateRender: false }, 0.5);
  postsTo(tl, root, to, 0.04, 0.95);
  const card = q(root, '[data-part="card-wrap"]');
  if (card) {
    if (to === "signup") tl.fromTo(card, { autoAlpha: 0, y: 26, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(1.5)", immediateRender: false }, 0.55);
    else tl.to(card, { autoAlpha: 0, y: 18, scale: 0.94, duration: 0.3, ease: "power2.in" }, 0.05);
  }
  // the uncovered form's rows rise as the panel leaves them
  const rows = qa(root, `[data-form="${to}"] [data-rise]`).filter((el) => !el.closest("[data-step]") || el.closest("[data-step]")?.getAttribute("data-step") === "details");
  tl.fromTo(rows, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", stagger: 0.04, immediateRender: false }, 0.42);
  return tl;
}

/** Sign-up steps: the current one slides out to the left, the next comes in from the right. */
export function stepChange(root: HTMLElement, from: string, to: string, reduce: boolean) {
  const out = q(root, `[data-step="${from}"]`);
  const inn = q(root, `[data-step="${to}"]`);
  const tl = gsap.timeline();
  if (!out || !inn) return tl;
  if (reduce) {
    tl.set(out, { visibility: "hidden", opacity: 0 });
    tl.set(inn, { visibility: "visible", opacity: 1, x: 0 });
    return tl;
  }
  tl.to(out, { x: -40, opacity: 0, duration: 0.28, ease: "power2.in" }, 0);
  tl.set(out, { visibility: "hidden" }, 0.28);
  tl.fromTo(inn, { visibility: "visible", x: 44, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: "power3.out", immediateRender: false }, 0.18);
  const rows = qa(inn, "[data-rise]");
  if (rows.length) tl.fromTo(rows, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out", stagger: 0.05, immediateRender: false }, 0.24);
  return tl;
}

export function shake(el: HTMLElement, reduce: boolean) {
  const tl = gsap.timeline();
  if (reduce) return tl;
  tl.to(el, { keyframes: { x: [0, -9, 8, -6, 4, -2, 0], easeEach: "sine.inOut" }, duration: 0.48 });
  return tl;
}

/** Seeded PRNG so the confetti burst is identical on every run. */
function makeRandom(seed: number) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { range: (a: number, b: number) => a + (b - a) * next() };
}

/**
 * The account exists: the panel grows over the whole page, the work fans
 * out, the profile card moves to the middle and becomes the account card;
 * one confetti burst and one sheen across the card.
 */
export function takeover(root: HTMLElement, { particles, reduce }: { particles: boolean; reduce: boolean }) {
  const tl = gsap.timeline();
  const panel = q(root, '[data-part="panel"]');
  if (!panel) return tl;
  const startLeft = parseFloat(panel.style.left) || PANEL_LEFT.signup;
  const startW = parseFloat(panel.style.width) || PANEL_W;
  const proxy = { p: 0 };
  const D = reduce ? 0.01 : 0.9;
  tl.to(
    proxy,
    {
      p: 1,
      duration: D,
      ease: "power3.inOut",
      onUpdate: () => gsap.set(panel, { left: startLeft + (INSET - startLeft) * proxy.p, width: startW + (PANEL_FULL_W - startW) * proxy.p }),
    },
    0
  );
  tl.to(qa(root, '[data-layer="login"], [data-layer="signup"]'), { autoAlpha: 0, duration: 0.3, ease: "power2.in" }, 0);
  const card = q(root, '[data-part="card-wrap"]');
  if (card) tl.to(card, { autoAlpha: 1, y: DONE_CARD.dy, scale: DONE_CARD.scale, duration: reduce ? 0.01 : 0.85, ease: "power3.inOut" }, 0.1);
  const done = q(root, '[data-layer="done"]');
  if (done) tl.to(done, { autoAlpha: 1, duration: 0.4, ease: "power2.out" }, reduce ? 0 : 0.55);
  if (done && !reduce) tl.fromTo(qa(done, "[data-rise]"), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", stagger: 0.08, immediateRender: false }, 0.6);
  if (reduce) return tl;
  postsTo(tl, root, "done", 0.08, 1.0);

  // one light swipe across the card: a solid bar, never a gradient
  const sheen = q(root, '[data-part="sheen"]');
  if (sheen) {
    tl.set(sheen, { autoAlpha: 1, xPercent: -170, rotation: 14 }, 1.0);
    tl.to(sheen, { xPercent: 540, duration: 0.9, ease: "power2.inOut" }, 1.0);
    tl.set(sheen, { autoAlpha: 0 }, 1.9);
  }

  if (particles) {
    const rnd = makeRandom(31);
    qa(root, '[data-part="confetti"] > span').forEach((el) => {
      const a = rnd.range(-Math.PI * 0.95, -Math.PI * 0.05);
      const d = rnd.range(190, 420);
      const dx = Math.cos(a) * d;
      const up = Math.sin(a) * d;
      tl.fromTo(
        el,
        { x: 0, y: 0, opacity: 1, rotation: 0, scale: rnd.range(0.8, 1.2) },
        {
          keyframes: { x: [0, dx * 0.7, dx], y: [0, up * 0.85, up + rnd.range(160, 260)], opacity: [1, 1, 0], easeEach: "power1.out" },
          rotation: rnd.range(-540, 540),
          duration: rnd.range(1.3, 1.7),
          ease: "none",
          immediateRender: false,
        },
        0.98 + rnd.range(0, 0.08)
      );
    });
  }
  return tl;
}

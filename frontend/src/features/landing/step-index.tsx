"use client";

import { LineSidebar } from "@/components/bits";

/**
 * Step index for the landing page's "How it works" section. It lives in
 * its own client component because the landing page itself is a server
 * component, and a click handler cannot cross that boundary: the nav
 * needs interactivity, the page only needs the nav.
 */

const STEPS = [
  "Enroll",
  "Learn in order",
  "Prove it with quizzes",
  "Review what you took",
];

export function StepIndex() {
  return (
    <LineSidebar
      items={STEPS}
      showIndex
      showMarker
      defaultActive={0}
      fontSize={0.95}
      itemGap={16}
      onItemClick={(index) => {
        const target = document.getElementById(`how-step-${index}`);
        if (!target) return;
        const reduce = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        target.scrollIntoView({
          behavior: reduce ? "auto" : "smooth",
          block: "center",
        });
      }}
    />
  );
}

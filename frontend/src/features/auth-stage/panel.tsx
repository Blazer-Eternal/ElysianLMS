"use client";

import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import gsap from "gsap";
import { apiClient } from "@/lib/api-client";
import { formatPrice } from "@/lib/utils";
import { useCatalog } from "@/features/catalog/queries";
import { Icon } from "@/components/ui/icon";
import type { ApiEnvelope } from "@/types/api";
import type { PlatformStats } from "@/types/marketing";
import { POST_SPOTS } from "./layout";
import { placePosts } from "./choreography";
import { CONFETTI } from "./tokens";
import { ProfileCard } from "./profile-card";
import type { StageFlow } from "./use-auth-stage";

/**
 * The stage panel: Elysian's live catalog as a collage of course prints,
 * the marketing headline on the log-in side, the live-preview caption on
 * the sign-up side, and the account card in the middle. Every number and
 * every print comes from the API; if it is unavailable the panel simply
 * runs on its type alone.
 */

const LEARNERS = ["AK", "NR", "SP", "TJ", "MB"];

function usePlatformStats() {
  return useQuery({
    queryKey: ["public", "stats"],
    queryFn: async (): Promise<PlatformStats | null> => {
      try {
        const response = await apiClient.get<ApiEnvelope<PlatformStats>>("/public/stats");
        return response.data.data ?? null;
      } catch {
        return null; // the panel renders without counters
      }
    },
    staleTime: 60_000,
    retry: false,
  });
}

export function Panel({ flow }: { flow: StageFlow }) {
  const { rootRef, mode, finale, finaleUser, values, openDashboard } = flow;
  const stats = usePlatformStats();
  const catalog = useCatalog({ page: 1, category: null });
  const courses = (catalog.data?.courses ?? []).slice(0, 5);
  const placedRef = useRef(false);

  // The catalog resolves after the stage has assembled: snap the prints
  // into their collage and let them rise once, when they first arrive.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || placedRef.current || !courses.length) return;
    placedRef.current = true;
    placePosts(root, mode);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const spots = POST_SPOTS[mode];
    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-post]"));
    gsap.fromTo(
      els,
      {
        opacity: 0,
        y: (i) => (spots[i]?.y ?? 0) + 34,
        rotation: (i) => (spots[i]?.r ?? 0) - 6,
      },
      {
        opacity: (i) => spots[i]?.o ?? 1,
        y: (i) => spots[i]?.y ?? 0,
        rotation: (i) => spots[i]?.r ?? 0,
        duration: 0.65,
        ease: "power3.out",
        stagger: 0.06,
        immediateRender: true,
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courses.length, mode]);

  const students = stats.data?.students;
  const first = finaleUser?.name.trim().split(/\s+/)[0] ?? "";

  return (
    <div data-part="panel" className="su-panel">
      {/* the collage: course prints, decorative and off the tab order */}
      <div aria-hidden>
        {courses.map((course) => (
          <div data-post key={course.id} className="su-post">
            <div className="su-post__img">
              {course.thumbnailUrl ? (
                <img src={course.thumbnailUrl} alt="" loading="lazy" />
              ) : (
                <span className="su-post__fallback">
                  <Icon name="book" size={26} strokeWidth={1.6} />
                </span>
              )}
            </div>
            <div className="su-post__body">
              <p className="su-post__title">{course.title}</p>
              <p className="su-post__meta">{course.teacher?.name ?? course.category?.name ?? "Elysian"}</p>
              <span className="su-post__price">{course.price > 0 ? formatPrice(course.price) : "Free"}</span>
            </div>
          </div>
        ))}
      </div>

      {/* the live account card */}
      <ProfileCard
        name={finaleUser?.name ?? values.name}
        email={finaleUser?.email ?? values.email}
        role={finaleUser?.role ?? "student"}
        finale={finale}
        onOpen={openDashboard}
      />

      {/* log in: what Elysian is, in words */}
      <div data-layer="login" className="su-layer su-layer--login">
        <span data-rise className="su-chip">
          <Icon name="star" size={13} strokeWidth={2} />
          Featured this week
        </span>

        <h2 data-rise className="su-panel__headline">
          Courses with a spine.
          <br />
          Progress that does not lie.
        </h2>

        <div data-rise className="su-panel__crowd">
          <span className="su-avatars">
            {LEARNERS.map((initials) => (
              <span key={initials} className="su-avatar">
                {initials}
              </span>
            ))}
          </span>
          <p className="su-panel__join">Join {typeof students === "number" ? students.toLocaleString() : "the"} learners</p>
        </div>

        {stats.data ? (
          <div data-rise className="su-panel__stats">
            <span>
              <strong>{stats.data.students.toLocaleString()}</strong> students
            </span>
            <span>
              <strong>{stats.data.courses.toLocaleString()}</strong> courses
            </span>
            <span>
              <strong>{stats.data.lessons.toLocaleString()}</strong> lessons
            </span>
          </div>
        ) : null}
      </div>

      {/* sign up: the card is the proof */}
      <div data-layer="signup" className="su-layer su-layer--signup">
        <span data-rise className="su-chip">
          <span className="su-live-dot" aria-hidden />
          Live preview
        </span>
        <p data-rise className="su-panel__caption">
          Your account builds as you type.
        </p>
      </div>

      {/* the finale's headline */}
      <div data-layer="done" className="su-layer su-layer--done">
        <h2 data-rise className="su-panel__headline">
          {finale === "signup" ? `Welcome to Elysian, ${first}.` : `Welcome back, ${first}.`}
        </h2>
        <p data-rise className="su-panel__caption">
          {finale === "signup"
            ? "Your first course is waiting in the catalog."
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

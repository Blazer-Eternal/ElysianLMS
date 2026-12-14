"use client";

import { useState } from "react";
import Image from "next/image";
import { Tabs, TabPanel } from "@/components/ui/tabs";

interface TourStop {
  id: string;
  label: string;
  src: string;
  width: number;
  height: number;
  title: string;
  caption: string;
}

/**
 * Real product screenshots instead of illustrations: the same views a
 * signed-in user sees. Tabs keep the page short; each panel renders only
 * the active screenshot (no hidden downloads).
 */
const STOPS: TourStop[] = [
  {
    id: "student",
    label: "Student dashboard",
    src: "/StudentDashboard.png",
    width: 1162,
    height: 756,
    title: "Know what to do next.",
    caption:
      "One dashboard shows your continue-learning point, course progress, pending payments, quiz results and the courses waiting for a review.",
  },
  {
    id: "learning",
    label: "Course player",
    src: "/LearningInterface.png",
    width: 1152,
    height: 867,
    title: "Learn without losing your place.",
    caption:
      "The outline sidebar tracks every section and lesson, the player resumes where you stopped, and quizzes open in the same flow.",
  },
  {
    id: "teacher",
    label: "Teacher workspace",
    src: "/TeacherDashboard.png",
    width: 1157,
    height: 721,
    title: "Build, publish, measure.",
    caption:
      "Course builders manage curriculum, quizzes and staff, while analytics surface enrolments, review averages and the questions students keep missing.",
  },
  {
    id: "admin",
    label: "Admin console",
    src: "/AdminDashboard.png",
    width: 740,
    height: 762,
    title: "Run the whole platform.",
    caption:
      "Platform totals, revenue, the course review queue, order reconciliation and risk flags — every administrative surface in one console.",
  },
];

export function ProductTour() {
  const [active, setActive] = useState(STOPS[0].id);

  return (
    <section id="product-tour" className="border-b border-line bg-surface">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="max-w-2xl pb-8">
          <p className="label pb-4">Inside the product</p>
          <h2 className="font-display text-[2rem] leading-tight font-semibold text-ink sm:text-[2.5rem]">
            The actual interface, not a rendering of it.
          </h2>
          <p className="mt-4 text-[15px] leading-7 text-ink-muted">
            Every screenshot below is the live product: the student dashboard,
            the course player, the instructor workspace and the admin console.
          </p>
        </div>

        <Tabs
          items={STOPS.map(({ id, label }) => ({ id, label }))}
          value={active}
          onChange={setActive}
          label="Product screenshots"
        />

        {STOPS.map((item) => (
          <TabPanel key={item.id} id={item.id} value={active} className="pt-8">
            <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-start lg:gap-12">
              <figure className="overflow-hidden rounded-card border border-line bg-paper">
                <Image
                  src={item.src}
                  alt={`${item.label} screenshot`}
                  width={item.width}
                  height={item.height}
                  sizes="(max-width: 1024px) 100vw, 720px"
                  className="h-auto w-full"
                />
              </figure>

              <div className="lg:pt-2">
                <p className="label pb-3">{item.label}</p>
                <h3 className="font-display text-2xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-3 text-[15px] leading-7 text-ink-muted">{item.caption}</p>
              </div>
            </div>
          </TabPanel>
        ))}
      </div>
    </section>
  );
}

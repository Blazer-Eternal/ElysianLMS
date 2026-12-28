"use client";

import { useQuery } from "@tanstack/react-query";
import { getData } from "@/lib/api-client";
import type { ApplicationQueue, ApplicationStatus, InstructorApplication } from "@/types/application";

/** GET /instructor-application/me — the signed-in user's own history. */
export function useMyApplications() {
  return useQuery({
    queryKey: ["applications", "mine"],
    queryFn: () => getData<{ items: InstructorApplication[] }>({ method: "GET", url: "/instructor-application/me" }),
    retry: false,
  });
}

/** GET /instructor-application?status= — admin queue, newest decisions last. */
export function useAdminApplications(status: ApplicationStatus | "all") {
  const query = status === "all" ? "" : `?status=${status}`;
  return useQuery({
    queryKey: ["applications", "queue", status],
    queryFn: () => getData<ApplicationQueue>({ method: "GET", url: `/instructor-application${query}` }),
    retry: false,
  });
}

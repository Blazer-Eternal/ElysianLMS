"use client";

import { useQuery } from "@tanstack/react-query";
import { getData } from "@/lib/api-client";
import { useAuth } from "@/features/auth/auth-provider";
import type { ApplicationQueue, ApplicationStatus, InstructorApplication } from "@/types/application";

/** GET /instructor-application/me — the signed-in user's own history. */
export function useMyApplications() {
  // Gated on session restore: the access token lives in memory and only
  // exists once auth settles, so firing earlier would send an anonymous
  // request and pin the query to a 401.
  const { status } = useAuth();
  return useQuery({
    queryKey: ["applications", "mine"],
    queryFn: () => getData<{ items: InstructorApplication[] }>({ method: "GET", url: "/instructor-application/me" }),
    enabled: status === "authenticated",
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

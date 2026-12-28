"use client";

import { useQuery } from "@tanstack/react-query";
import { getData } from "@/lib/api-client";

/** The full self-profile as GET /user/me returns it. */
export interface MyProfile {
  id: number;
  name: string;
  email: string;
  role: "student" | "teacher" | "admin";
  avatarUrl: string | null;
  headline: string | null;
  bio: string | null;
  phone: string | null;
  country: string | null;
  preferredLanguage: string | null;
  emailVerified: boolean;
  createdAt: string;
}

/** GET /user/me — always fetched fresh; the stored session only carries id/name/email/role. */
export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: () => getData<MyProfile>({ method: "GET", url: "/user/me" }),
    retry: false,
  });
}

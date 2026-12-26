import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthStage } from "@/features/auth-stage/auth-stage";

export const metadata: Metadata = {
  title: "Create account",
  description: "Join Elysian: free courses open instantly, no card required.",
};

/** The stage reads the query string (next). */
export default function RegisterPage() {
  return (
    <Suspense>
      <AuthStage initialMode="signup" />
    </Suspense>
  );
}

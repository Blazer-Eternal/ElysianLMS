import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthStage } from "@/features/auth-stage/auth-stage";

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in to Elysian and pick up your courses where you left them.",
};

/** The stage reads the query string (next, registered, reset). */
export default function LoginPage() {
  return (
    <Suspense>
      <AuthStage initialMode="login" />
    </Suspense>
  );
}

"use client";

import { useAuth } from "@/features/auth/auth-provider";
import { ButtonLink, type ButtonLinkProps } from "@/components/ui/button";

/** Role-aware landing: students get the learning desk, staff the console. */
export function dashboardHrefFor(role: string | null | undefined): string {
  return role === "student" ? "/home" : "/dashboard";
}

type AuthCtaProps = Omit<ButtonLinkProps, "href" | "children"> & {
  /** Label for signed-out visitors. */
  children: string;
  /** Where guests go (defaults to signup). */
  guestHref?: string;
  /** Label swap for signed-in visitors (defaults to keeping the guest label). */
  authLabel?: string;
  /** Destination for signed-in visitors (defaults to their dashboard). */
  authHref?: string;
};

/**
 * One CTA, two audiences. Marketing sections render this so a signed-in
 * visitor is never told to "create account" — they get a straight line
 * into their dashboard (or the catalog, when the copy is about picking a
 * course). Static during the brief session-restore window: guests see the
 * guest variant, and an early click is caught by the auth stage's own
 * authenticated-visitor redirect.
 */
export function AuthCtaLink({
  children,
  guestHref = "/register",
  authLabel,
  authHref,
  ...props
}: AuthCtaProps) {
  const { user, status } = useAuth();
  const signedIn = status === "authenticated";

  return (
    <ButtonLink
      href={signedIn ? (authHref ?? dashboardHrefFor(user?.role)) : guestHref}
      {...props}
    >
      {signedIn && authLabel ? authLabel : children}
    </ButtonLink>
  );
}

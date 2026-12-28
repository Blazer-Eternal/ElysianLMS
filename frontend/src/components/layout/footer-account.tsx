"use client";

import Link from "next/link";
import { useAuth } from "@/features/auth/auth-provider";
import { dashboardHrefFor } from "@/components/auth/auth-cta";

const GUEST_LINKS = [
  { href: "/login", label: "Sign in" },
  { href: "/register", label: "Create account" },
  { href: "/forgot-password", label: "Reset password" },
];

/**
 * The footer's Account column. Guests get the signup prompts; signed-in
 * visitors get direct routes into the app plus sign out — the public
 * site never pitches "create account" to someone who already has one.
 */
export function FooterAccount() {
  const { user, status, logout } = useAuth();
  const signedIn = status === "authenticated" && user;

  const links = signedIn
    ? [
        { href: dashboardHrefFor(user.role), label: "Open dashboard" },
        { href: "/profile", label: "Profile" },
        { href: "/settings", label: "Settings" },
      ]
    : GUEST_LINKS;

  return (
    <nav aria-label="Account">
      <p className="label pb-3">Account</p>
      <ul className="flex flex-col gap-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="link-underline text-sm text-ink-muted transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          </li>
        ))}
        {signedIn ? (
          <li>
            <button
              type="button"
              onClick={() => void logout()}
              className="link-underline cursor-pointer text-sm text-ink-muted transition-colors hover:text-ink"
            >
              Sign out
            </button>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}

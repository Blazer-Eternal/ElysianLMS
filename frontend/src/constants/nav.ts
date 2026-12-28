import type { IconName } from "@/components/ui/icon";
import type { Role } from "@/types/auth";

/**
 * Single source of truth for the authenticated navigation.
 * Every role gets its own section layout: a student's sidebar is a
 * learning desk, a teacher's is a studio, an admin's is a control room
 * grouped by the kind of decision being made. Sections carry a role gate
 * and only ever point at routes that exist in this app — an admin's
 * Orders link, for example, exists only under Financial (Administration)
 * so platform management never mixes with personal purchases.
 * Public-site links live in the (public) navbar and stay few on purpose.
 */

export interface NavItem {
  label: string;
  href: string;
  icon: IconName;
  /** `undefined` = every signed-in user. */
  roles?: Role[];
}

export interface NavSection {
  /** `undefined` = every signed-in user. */
  roles?: Role[];
  label: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  /* ------------------------------ student ---------------------------- */
  {
    label: "Learn",
    roles: ["student"],
    items: [
      { label: "Home", href: "/home", icon: "home" },
      { label: "My learning", href: "/my-learning", icon: "cap" },
      { label: "Certificates", href: "/certificates", icon: "trophy" },
      { label: "Search", href: "/search", icon: "search" },
    ],
  },
  {
    label: "Personal",
    roles: ["student"],
    items: [
      { label: "Orders", href: "/orders", icon: "bag" },
      { label: "Teach on Elysian", href: "/teach", icon: "send" },
    ],
  },

  /* ------------------------------ teacher ---------------------------- */
  {
    label: "Console",
    roles: ["teacher"],
    items: [{ label: "Dashboard", href: "/dashboard", icon: "chart" }],
  },
  {
    label: "Teaching",
    roles: ["teacher"],
    items: [{ label: "Workspace", href: "/teaching", icon: "book" }],
  },
  {
    label: "Learn",
    roles: ["teacher"],
    items: [
      { label: "My learning", href: "/my-learning", icon: "cap" },
      { label: "Certificates", href: "/certificates", icon: "trophy" },
      { label: "Search", href: "/search", icon: "search" },
    ],
  },

  /* ------------------------------- admin ----------------------------- */
  {
    label: "Overview",
    roles: ["admin"],
    items: [{ label: "Dashboard", href: "/dashboard", icon: "chart" }],
  },
  {
    label: "User mgmt",
    roles: ["admin"],
    items: [
      { label: "Users", href: "/admin/users", icon: "users" },
      { label: "Applications", href: "/admin/applications", icon: "inbox" },
    ],
  },
  {
    label: "Academic",
    roles: ["admin"],
    items: [
      { label: "Categories", href: "/admin/categories", icon: "layers" },
      { label: "Review queue", href: "/dashboard#review-queue", icon: "inbox" },
      { label: "Workspace", href: "/teaching", icon: "book" },
    ],
  },
  {
    label: "Financial",
    roles: ["admin"],
    items: [{ label: "Orders", href: "/admin/orders", icon: "bag" }],
  },
  {
    label: "Platform",
    roles: ["admin"],
    items: [
      { label: "Catalog", href: "/courses", icon: "document" },
      { label: "Search", href: "/search", icon: "search" },
    ],
  },
  {
    label: "System",
    roles: ["admin"],
    items: [{ label: "Health", href: "/dashboard#system-health", icon: "target" }],
  },

  /* ------------------------- personal account ------------------------ */
  {
    label: "Account",
    items: [
      { label: "Notifications", href: "/notifications", icon: "bell" },
      { label: "Orders", href: "/orders", icon: "bag", roles: ["teacher"] },
      { label: "Profile", href: "/profile", icon: "user" },
      { label: "Settings", href: "/settings", icon: "sliders" },
    ],
  },
];

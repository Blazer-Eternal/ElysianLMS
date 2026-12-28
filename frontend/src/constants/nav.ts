import type { IconName } from "@/components/ui/icon";
import type { Role } from "@/types/auth";

/**
 * Single source of truth for the authenticated navigation.
 * Every role gets its own section layout: a student's sidebar is a
 * learning desk, a teacher's is a studio, an admin's is a control room
 * grouped by the kind of decision being made. Sections carry a role gate
 * and only ever point at routes that exist in this app — an admin's
 * personal Orders link, for example, lives under Account so platform
 * financial management never mixes with personal purchases.
 * Public-site links live in the (public) navbar and stay few on purpose.
 *
 * The admin tree follows the platform operator's spec exactly: Overview,
 * User management, Academic management, Financial management, Platform
 * management, System, Account. Instructor applications are the one
 * addition — a decision workflow with nowhere else to live, filed under
 * User management where the people it decides on already are.
 */

export interface NavItem {
  label: string;
  href: string;
  icon: IconName;
  /** `undefined` = every signed-in user. */
  roles?: Role[];
  /** Rendered as a button that ends the session instead of a link. */
  action?: "sign-out";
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
    items: [
      { label: "Dashboard", href: "/dashboard", icon: "chart" },
      { label: "Analytics", href: "/admin/analytics", icon: "pulse" },
    ],
  },
  {
    label: "User management",
    roles: ["admin"],
    items: [
      { label: "All Users", href: "/admin/users", icon: "users" },
      { label: "Students", href: "/admin/students", icon: "cap" },
      { label: "Teachers", href: "/admin/teachers", icon: "book" },
      { label: "Teaching Assistants", href: "/admin/tas", icon: "user" },
      { label: "Applications", href: "/admin/applications", icon: "inbox" },
      { label: "Roles & Permissions", href: "/admin/roles", icon: "shield" },
    ],
  },
  {
    label: "Academic management",
    roles: ["admin"],
    items: [
      { label: "Courses", href: "/admin/courses", icon: "book" },
      { label: "Categories", href: "/admin/categories", icon: "layers" },
      { label: "Course Reviews", href: "/admin/reviews", icon: "star" },
      { label: "Enrollments", href: "/admin/enrollments", icon: "clipboard" },
      { label: "Assessments", href: "/admin/assessments", icon: "checklist" },
      { label: "Certificates", href: "/admin/certificates", icon: "trophy" },
    ],
  },
  {
    label: "Financial management",
    roles: ["admin"],
    items: [
      { label: "Orders", href: "/admin/orders", icon: "bag" },
      { label: "Payments", href: "/admin/payments", icon: "wallet" },
      { label: "Refunds", href: "/admin/refunds", icon: "refresh" },
      { label: "Subscriptions", href: "/admin/subscriptions", icon: "repeat" },
      { label: "Coupons", href: "/admin/coupons", icon: "ticket" },
      { label: "Instructor Payouts", href: "/admin/payouts", icon: "money" },
    ],
  },
  {
    label: "Platform management",
    roles: ["admin"],
    items: [
      { label: "Notifications", href: "/admin/notifications", icon: "bell" },
      { label: "Announcements", href: "/admin/announcements", icon: "megaphone" },
      { label: "Support Tickets", href: "/admin/support", icon: "help" },
      { label: "Reports", href: "/admin/reports", icon: "document" },
    ],
  },
  {
    label: "System",
    roles: ["admin"],
    items: [
      { label: "Audit Logs", href: "/admin/audit-logs", icon: "history" },
      { label: "System Health", href: "/admin/health", icon: "pulse" },
      { label: "Settings", href: "/admin/settings", icon: "sliders" },
    ],
  },

  /* ------------------------- personal account ------------------------ */
  {
    label: "Account",
    items: [
      { label: "Notifications", href: "/notifications", icon: "bell" },
      { label: "Orders", href: "/orders", icon: "bag", roles: ["teacher"] },
      { label: "Profile", href: "/profile", icon: "user" },
      { label: "Preferences", href: "/settings", icon: "sliders" },
      { label: "Sign Out", href: "#sign-out", icon: "logout", action: "sign-out" },
    ],
  },
];

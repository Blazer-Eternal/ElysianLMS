"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth-provider";
import { NAV_SECTIONS } from "@/constants/nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useTheme } from "@/components/providers/theme-provider";
import { UserMenu } from "@/components/layout/user-menu";
import { NotificationBell } from "@/features/notifications/notification-bell";
import { Icon, type IconName } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const SIDEBAR_KEY = "elysian.sidebar.collapsed";
const THEME_ORDER = ["light", "dark", "system"] as const;

/**
 * localStorage-backed rail preference, read through useSyncExternalStore:
 * the server snapshot is always "expanded", so hydration never mismatches,
 * and the value lives outside React's render cycle (no setState-in-effect).
 */
const railStore = (() => {
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());
  const read = () => {
    try {
      return window.localStorage.getItem(SIDEBAR_KEY) === "1";
    } catch {
      return false;
    }
  };

  if (typeof window !== "undefined") {
    // Another tab toggling the rail should reflect here too.
    window.addEventListener("storage", (event) => {
      if (event.key === SIDEBAR_KEY) notify();
    });
  }

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    read,
    write(value: boolean) {
      try {
        window.localStorage.setItem(SIDEBAR_KEY, value ? "1" : "0");
      } catch {
        // Private mode: the rail still toggles, just not persistently.
      }
      notify();
    },
  };
})();

/** Wordmark: monogram tile + Fraunces name, used in every chrome. */
export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5">
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-md bg-pine font-display text-lg leading-none font-semibold text-paper transition-transform duration-150 group-hover:-translate-y-0.5"
      >
        E
      </span>
      <span className="font-display text-xl font-semibold tracking-tight text-ink">
        Elysian
      </span>
    </Link>
  );
}

/**
 * Sectioned links for the current account. Hash targets
 * (/dashboard#review-queue) are matched on their path so the parent page
 * still reads as active. In the collapsed rail every label becomes a
 * screen-reader string plus a native hover tooltip.
 */
function NavList({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const sections = NAV_SECTIONS.filter(
    (section) => !section.roles || (user ? section.roles.includes(user.role) : false)
  )
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => !item.roles || (user ? item.roles.includes(user.role) : false)
      ),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <nav aria-label="Main" className="flex flex-col gap-5">
      {sections.map((section) => (
        <div key={section.label}>
          {collapsed ? (
            <span aria-hidden className="mx-2 mb-2 block h-px bg-line" />
          ) : (
            <p className="label px-3 pb-2">{section.label}</p>
          )}
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item) => {
              const path = item.href.split("#")[0];
              const active =
                !item.action && (pathname === path || pathname.startsWith(`${path}/`));
              const classes = cn(
                "relative flex items-center gap-3 rounded-(--radius-control) text-sm transition-colors",
                collapsed ? "justify-center px-0 py-2.5" : "px-3 py-2",
                active
                  ? "bg-pine-soft font-medium text-pine"
                  : "text-ink-muted hover:bg-surface-muted hover:text-ink"
              );
              const inner = (
                <>
                  {active ? (
                    <span
                      aria-hidden
                      className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-pine"
                    />
                  ) : null}
                  <Icon name={item.icon} size={17} />
                  <span className={collapsed ? "sr-only" : ""}>{item.label}</span>
                </>
              );

              // "Sign Out" is an action, not a place: a button so the
              // keyboard and screen readers get a control, not a dead link.
              if (item.action === "sign-out") {
                return (
                  <li key={item.href}>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate?.();
                        void logout();
                      }}
                      title={collapsed ? item.label : undefined}
                      className={cn(classes, "w-full text-left")}
                    >
                      {inner}
                    </button>
                  </li>
                );
              }

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    title={collapsed ? item.label : undefined}
                    className={classes}
                  >
                    {inner}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Light → dark → system, one tap, for the collapsed icon rail. */
function ThemeCycle() {
  const { theme, setTheme } = useTheme();
  const index = Math.max(0, THEME_ORDER.indexOf(theme as (typeof THEME_ORDER)[number]));
  const next = THEME_ORDER[(index + 1) % THEME_ORDER.length];
  const icon: IconName = theme === "dark" ? "moon" : theme === "system" ? "monitor" : "sun";

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Theme: ${theme}. Switch to ${next}`}
      title={`Theme: ${theme}`}
      className="flex size-9 items-center justify-center rounded-(--radius-control) border border-line bg-surface text-ink transition-colors hover:border-line-strong"
    >
      <Icon name={icon} size={17} />
    </button>
  );
}

/**
 * Authenticated chrome: fixed sidebar on desktop (collapsible to an icon
 * rail, preference persisted), top bar with a slide-over drawer on small
 * screens. The page owns the only visible scrollbar — the sidebar nav
 * scrolls internally only when it overflows, without drawing a second
 * scrollbar next to it. Pages own their own padding.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const { status, user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const collapsed = useSyncExternalStore(railStore.subscribe, railStore.read, () => false);

  // Close the drawer whenever the route changes: NavList reports every
  // navigation, and the guard effect below still covers session death.
  useEffect(() => {
    if (status === "guest") {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [status, pathname, router]);

  const homeHref = user?.role === "student" ? "/home" : "/dashboard";

  return (
    <div
      className={cn(
        "min-h-dvh transition-[padding] duration-200 ease-out motion-reduce:transition-none",
        collapsed ? "lg:pl-16" : "lg:pl-64"
      )}
    >
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-surface transition-[width] duration-200 ease-out motion-reduce:transition-none lg:flex",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {/* Brand + rail toggle */}
        {collapsed ? (
          <div className="flex justify-center px-2 pt-5 pb-1">
            <Link href={homeHref} aria-label="Elysian home" className="group">
              <span
                aria-hidden
                className="flex size-8 items-center justify-center rounded-md bg-pine font-display text-lg leading-none font-semibold text-paper transition-transform duration-150 group-hover:-translate-y-0.5"
              >
                E
              </span>
            </Link>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 px-4 py-5 pr-3">
            <Wordmark href={homeHref} />
            <button
              type="button"
              onClick={() => railStore.write(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="flex size-8 shrink-0 items-center justify-center rounded-(--radius-control) text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              <Icon name="chevron-left" size={16} />
            </button>
          </div>
        )}

        {collapsed ? (
          <div className="flex justify-center pb-1">
            <button
              type="button"
              onClick={() => railStore.write(false)}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="flex size-8 items-center justify-center rounded-(--radius-control) text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              <Icon name="chevron-right" size={16} />
            </button>
          </div>
        ) : null}

        {/* Nav scrolls only when it overflows; the scrollbar stays hidden
            so the page keeps the single visible scrollbar. */}
        <div
          className={cn(
            "no-scrollbar min-h-0 flex-1 overflow-y-auto pb-4",
            collapsed ? "px-2 pt-2" : "px-3 pt-2"
          )}
        >
          {status === "loading" ? (
            <div className="flex justify-center py-6">
              <Spinner />
            </div>
          ) : (
            <NavList collapsed={collapsed} />
          )}
        </div>

        {/* Footer: notifications, theme selector, account */}
        {collapsed ? (
          <div className="flex flex-col items-center gap-2 border-t border-line px-2 py-4">
            <NotificationBell align="start" />
            <ThemeCycle />
            <UserMenu iconOnly placement="top" align="start" />
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 border-t border-line px-3 py-4">
            <NotificationBell variant="row" />
            <ThemeToggle className="w-full justify-center" />
            <UserMenu placement="top" align="end" />
          </div>
        )}
      </aside>

      {/* Mobile / tablet top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-paper px-4 py-3 lg:hidden">
        <Wordmark href={homeHref} />
        <div className="flex items-center gap-2">
          <NotificationBell />
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
            className="flex size-9 items-center justify-center rounded-(--radius-control) border border-line bg-surface text-ink transition-colors hover:border-line-strong"
          >
            <Icon name="menu" size={18} />
          </button>
          <UserMenu compact />
        </div>
      </header>

      <main id="main" className="min-h-dvh">
        {children}
      </main>

      {/* Slide-over drawer for small screens */}
      {open ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
        >
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink/40"
          />
          <div className="absolute inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col border-l border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line px-4 py-4">
              <span className="min-w-0">
                <span className="block truncate font-display text-lg font-semibold text-ink">
                  {user?.name ?? "Menu"}
                </span>
                <span className="label">{user?.role ?? ""}</span>
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation"
                className="flex size-9 shrink-0 items-center justify-center rounded-(--radius-control) text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-3 py-4">
              <NavList onNavigate={() => setOpen(false)} />
            </div>

            <div className="border-t border-line px-4 py-4">
              <ThemeToggle className="w-full justify-center" />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";

import { ItemSearch } from "@/components/ItemSearch";
import { ScanStatusBadge } from "@/components/ScanStatusBadge";
import { BrandMark } from "@/components/ui/BrandMark";
import { signOut } from "@/lib/auth/actions";
import { createBrowserClient } from "@/lib/supabase/browser";
import type { ScanStatus } from "@/lib/supabase/database.types";

const PRIMARY_LINKS = [
  { href: "/", matchPrefix: "/syndicates", label: "Syndicates" },
  { href: "/ducats", label: "Ducats" },
  { href: "/relics", label: "Relics" },
  { href: "/flips", label: "Deals" },
  { href: "/mods", label: "Mods" },
] as const;

const DRAWER_LINKS = [
  { href: "/", label: "Syndicates" },
  { href: "/ducats", label: "Baro Ducats" },
  { href: "/relics", label: "Relics" },
  { href: "/flips", label: "Deals" },
  { href: "/mods", label: "Mod Stash" },
  { href: "/watchlist", label: "Watchlist" },
  { href: "/alerts", label: "Alerts" },
  { href: "/status", label: "Scan Status" },
] as const;

function isRouteActive(pathname: string, href: string, matchPrefix?: string): boolean {
  if (href === "/") {
    return (
      pathname === "/" ||
      (matchPrefix ? pathname === matchPrefix || pathname.startsWith(`${matchPrefix}/`) : false)
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeaderBar({
  status,
  lastRunLabel,
  userEmail: initialUserEmail = null,
}: {
  status: ScanStatus;
  lastRunLabel: string;
  userEmail?: string | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(initialUserEmail);
  const loginHref = `/login?next=${encodeURIComponent(pathname || "/")}`;

  useEffect(() => {
    let active = true;
    const supabase = createBrowserClient();

    void supabase.auth.getSession().then(({ data: { session } }) => {
      if (active) {
        setUserEmail(session?.user?.email ?? null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setUserEmail(session?.user?.email ?? null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-rail">
      <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-6">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="desk-interactive flex shrink-0 items-center gap-2 hover:opacity-90"
          >
            <BrandMark size={22} />
            <span className="text-sm font-semibold tracking-tight text-platinum">
              Tenno Desk
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {PRIMARY_LINKS.map((link) => {
              const active = isRouteActive(
                pathname,
                link.href,
                "matchPrefix" in link ? link.matchPrefix : undefined,
              );
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`desk-interactive relative inline-flex h-12 items-center px-2.5 text-[13px] font-medium ${
                    active ? "text-platinum" : "text-platinum-dim hover:text-platinum"
                  }`}
                >
                  {link.label}
                  {active ? (
                    <span
                      aria-hidden
                      className="absolute right-2.5 bottom-0 left-2.5 h-[2px] bg-cyan"
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-2 lg:flex-initial">
          <div className="min-w-0 flex-1 sm:max-w-[220px] lg:w-52 lg:flex-initial">
            <ItemSearch />
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            {userEmail ? (
              <>
                <Link
                  href="/watchlist"
                  className="desk-interactive inline-flex h-8 items-center rounded px-2 text-xs text-platinum-dim hover:text-platinum"
                  title={userEmail}
                >
                  Watchlist
                </Link>
                <form action={signOut}>
                  <button
                    type="submit"
                    className="desk-interactive inline-flex h-8 items-center gap-1 rounded px-2 text-xs text-platinum-faint hover:text-platinum"
                    title={`Sign out (${userEmail})`}
                  >
                    <LogOut size={13} strokeWidth={1.75} aria-hidden />
                    Sign out
                  </button>
                </form>
              </>
            ) : (
              <Link
                href={loginHref}
                className="desk-interactive inline-flex h-8 items-center rounded border border-line px-2.5 text-xs font-medium text-platinum-dim hover:border-line-strong hover:text-platinum"
              >
                Sign in
              </Link>
            )}
          </div>

          <button
            type="button"
            className="desk-interactive inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-line text-platinum-dim hover:border-line-strong hover:text-platinum lg:hidden"
            aria-expanded={open}
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <X size={16} strokeWidth={1.75} aria-hidden />
            ) : (
              <Menu size={16} strokeWidth={1.75} aria-hidden />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-line bg-void-inset px-4 py-3 sm:px-6 lg:hidden"
        >
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-1 sm:grid-cols-4">
            {DRAWER_LINKS.map((link) => {
              const active = isRouteActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`desk-interactive flex h-9 items-center rounded px-2.5 text-xs font-medium ${
                    active
                      ? "bg-void-panel text-cyan"
                      : "text-platinum-dim hover:bg-void-raised hover:text-platinum"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="mx-auto mt-3 flex max-w-[1440px] items-center justify-between border-t border-line/60 pt-3">
            <Link
              href="/status"
              onClick={() => setOpen(false)}
              className="desk-interactive inline-flex items-center gap-2 text-xs text-platinum-dim hover:text-platinum"
            >
              <ScanStatusBadge status={status} compact />
              <span className="font-mono-num">updated {lastRunLabel}</span>
            </Link>

            {userEmail ? (
              <form action={signOut}>
                <button
                  type="submit"
                  className="desk-interactive inline-flex h-8 items-center gap-1 rounded border border-line px-2.5 text-xs text-platinum-dim hover:text-platinum"
                >
                  Sign out
                </button>
              </form>
            ) : (
              <Link
                href={loginHref}
                onClick={() => setOpen(false)}
                className="desk-interactive inline-flex h-8 items-center rounded border border-line px-2.5 text-xs font-medium text-platinum hover:border-line-strong"
              >
                Sign in
              </Link>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

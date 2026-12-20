"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  Coins,
  Gem,
  Layers,
  LogIn,
  LogOut,
  Menu,
  Shield,
  Sparkles,
  Star,
  X,
} from "lucide-react";

import { ItemSearch } from "@/components/ItemSearch";
import { ScanStatusBadge } from "@/components/ScanStatusBadge";
import { BrandMark } from "@/components/ui/BrandMark";
import { signOut } from "@/lib/auth/actions";
import { createBrowserClient } from "@/lib/supabase/browser";
import type { ScanStatus } from "@/lib/supabase/database.types";

const PRIMARY_LINKS = [
  { href: "/", matchPrefix: "/syndicates", label: "Syndicates", icon: Shield },
  { href: "/ducats", label: "Ducats", icon: Coins },
  { href: "/relics", label: "Relics", icon: Gem },
  { href: "/flips", label: "Deals", icon: Sparkles },
  { href: "/mods", label: "Mods", icon: Layers },
] as const;

const DRAWER_GROUPS = [
  {
    label: "Farming",
    links: [
      { href: "/", label: "Syndicates", icon: Shield },
      { href: "/ducats", label: "Baro Ducats", icon: Coins },
      { href: "/relics", label: "Relics", icon: Gem },
      { href: "/mods", label: "Mod Stash", icon: Layers },
    ],
  },
  {
    label: "Market",
    links: [
      { href: "/flips", label: "Deals", icon: Sparkles },
      { href: "/watchlist", label: "Watchlist", icon: Star },
      { href: "/alerts", label: "Alerts", icon: Bell },
    ],
  },
  {
    label: "System",
    links: [{ href: "/status", label: "Scan Status", icon: Activity }],
  },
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
    <header className="sticky top-0 z-30 border-b border-line/70 bg-rail/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-5">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="desk-interactive flex shrink-0 items-center gap-2.5 rounded py-1 hover:opacity-90"
          >
            <BrandMark size={26} />
            <span className="font-display text-base font-bold tracking-tight text-platinum">
              Tenno <span className="text-gold">Desk</span>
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
                  className={`desk-interactive inline-flex h-9 items-center rounded px-3 text-sm font-medium ${
                    active
                      ? "bg-void-panel text-cyan"
                      : "text-platinum-dim hover:bg-void-raised hover:text-platinum"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-2.5 lg:flex-initial">
          <div className="min-w-0 flex-1 sm:max-w-[240px] lg:w-56 lg:flex-initial">
            <ItemSearch />
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            {userEmail ? (
              <>
                <Link
                  href="/watchlist"
                  className="desk-interactive inline-flex h-9 items-center gap-1.5 rounded px-2.5 text-xs font-medium text-platinum-dim hover:bg-void-raised hover:text-platinum"
                  title={userEmail}
                >
                  <Star size={13} strokeWidth={1.75} aria-hidden />
                  Watchlist
                </Link>
                <form action={signOut}>
                  <button
                    type="submit"
                    className="desk-interactive inline-flex h-9 items-center gap-1 rounded px-2.5 text-xs font-medium text-platinum-faint hover:bg-void-raised hover:text-cyan"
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
                className="desk-interactive inline-flex h-9 items-center gap-1.5 rounded bg-void-raised px-3 text-xs font-medium text-platinum-dim hover:bg-void-panel hover:text-cyan"
              >
                <LogIn size={13} strokeWidth={1.75} aria-hidden />
                Sign in
              </Link>
            )}
          </div>

          <button
            type="button"
            className="desk-interactive inline-flex h-10 w-10 shrink-0 items-center justify-center rounded bg-void-raised text-platinum-dim hover:bg-void-panel hover:text-platinum lg:hidden"
            aria-expanded={open}
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <X size={18} strokeWidth={1.75} aria-hidden />
            ) : (
              <Menu size={18} strokeWidth={1.75} aria-hidden />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-line/60 bg-void-inset px-4 py-4 sm:px-6 lg:hidden"
        >
          <div className="mx-auto grid max-w-[1440px] gap-4 sm:grid-cols-3">
            {DRAWER_GROUPS.map((group) => (
              <div key={group.label} className="flex flex-col gap-1">
                <span className="label-1 px-2 pb-1">{group.label}</span>
                {group.links.map((link) => {
                  const Icon = link.icon;
                  const active = isRouteActive(pathname, link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={`desk-interactive flex min-h-10 items-center gap-2.5 rounded px-3 py-2 text-sm font-medium ${
                        active
                          ? "bg-void-panel text-cyan"
                          : "text-platinum-dim hover:bg-void-raised hover:text-platinum"
                      }`}
                    >
                      <Icon
                        size={15}
                        strokeWidth={1.75}
                        className={active ? "text-cyan" : "text-platinum-faint"}
                        aria-hidden
                      />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="mx-auto mt-4 flex max-w-[1440px] flex-wrap items-center justify-between gap-3 border-t border-line/50 pt-4">
            <Link
              href="/status"
              onClick={() => setOpen(false)}
              className="desk-interactive inline-flex min-h-9 items-center gap-2 text-xs text-platinum-dim hover:text-cyan"
            >
              <ScanStatusBadge status={status} compact />
              <span className="font-mono-num">updated {lastRunLabel}</span>
            </Link>

            {userEmail ? (
              <form action={signOut}>
                <button
                  type="submit"
                  className="desk-interactive inline-flex min-h-9 items-center gap-1.5 rounded bg-void-raised px-3 text-xs font-medium text-platinum-dim hover:bg-void-panel hover:text-platinum"
                >
                  <LogOut size={13} strokeWidth={1.75} aria-hidden />
                  Sign out
                </button>
              </form>
            ) : (
              <Link
                href={loginHref}
                onClick={() => setOpen(false)}
                className="desk-interactive inline-flex min-h-9 items-center gap-1.5 rounded bg-cyan/15 px-3.5 text-xs font-semibold text-cyan hover:bg-cyan/25"
              >
                <LogIn size={13} strokeWidth={1.75} aria-hidden />
                Sign in
              </Link>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

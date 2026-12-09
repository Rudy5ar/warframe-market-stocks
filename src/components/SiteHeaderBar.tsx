"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  Coins,
  Gem,
  Layers,
  LayoutDashboard,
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
import type { ScanStatus } from "@/lib/supabase/database.types";

const PRIMARY_LINKS = [
  { href: "/", label: "Workbench", icon: LayoutDashboard },
  { href: "/flips", label: "Deals", icon: Sparkles },
  { href: "/syndicates", label: "Syndicates", icon: Shield },
  { href: "/ducats", label: "Ducats", icon: Coins },
  { href: "/relics", label: "Relics", icon: Gem },
  { href: "/mods", label: "Mods", icon: Layers },
  { href: "/watchlist", label: "Watchlist", icon: Star },
  { href: "/alerts", label: "Alerts", icon: Bell },
] as const;

const DRAWER_GROUPS = [
  {
    label: "Session",
    links: [
      { href: "/", label: "Workbench", icon: LayoutDashboard },
      { href: "/flips", label: "Deals", icon: Sparkles },
      { href: "/watchlist", label: "Watchlist", icon: Star },
      { href: "/alerts", label: "Alerts", icon: Bell },
    ],
  },
  {
    label: "Farming",
    links: [
      { href: "/syndicates", label: "Syndicates", icon: Shield },
      { href: "/ducats", label: "Ducats", icon: Coins },
      { href: "/relics", label: "Relics", icon: Gem },
      { href: "/mods", label: "Mods", icon: Layers },
    ],
  },
  {
    label: "Operations",
    links: [{ href: "/status", label: "Scan Status", icon: Activity }],
  },
] as const;

function isRouteActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeaderBar({
  status,
  lastRunLabel,
  userEmail,
}: {
  status: ScanStatus;
  lastRunLabel: string;
  userEmail: string | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const loginHref = `/login?next=${encodeURIComponent(pathname || "/")}`;
  const statusActive = isRouteActive(pathname, "/status");

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-rail">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-6">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="desk-interactive flex shrink-0 items-center gap-2.5 rounded py-1 hover:opacity-90"
          >
            <BrandMark size={28} />
            <span className="font-display text-base font-bold tracking-tight text-platinum">
              Tenno <span className="text-gold">Desk</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Primary">
            {PRIMARY_LINKS.map((link) => {
              const active = isRouteActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`desk-interactive relative flex h-14 items-center px-3 text-xs font-semibold tracking-wide ${
                    active ? "text-gold" : "text-platinum-dim hover:text-platinum"
                  }`}
                >
                  <span>{link.label}</span>
                  {active ? (
                    <span
                      className="absolute inset-x-2 bottom-0 h-0.5 bg-gold"
                      aria-hidden
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3 xl:flex-initial">
          <div className="min-w-0 flex-1 sm:max-w-[220px] xl:w-52 xl:flex-initial">
            <ItemSearch />
          </div>

          <Link
            href="/status"
            aria-current={statusActive ? "page" : undefined}
            className={`desk-interactive hidden h-9 shrink-0 items-center gap-2 rounded border px-2.5 text-xs md:inline-flex ${
              statusActive
                ? "border-gold bg-void-panel text-gold"
                : "border-line bg-void-raised text-platinum-dim hover:border-line-strong hover:text-platinum"
            }`}
            title="View catalog scan status"
          >
            <ScanStatusBadge status={status} compact />
            <span className="font-mono-num text-platinum-dim">{lastRunLabel}</span>
          </Link>

          {userEmail ? (
            <div className="hidden shrink-0 items-center gap-1.5 rounded border border-line bg-void-inset px-2.5 py-1 sm:inline-flex">
              <span
                className="max-w-[120px] truncate text-xs text-platinum-dim"
                title={userEmail}
              >
                {userEmail}
              </span>
              <form action={signOut}>
                <button
                  type="submit"
                  title="Sign out"
                  aria-label="Sign out"
                  className="desk-interactive inline-flex h-7 w-7 items-center justify-center rounded text-platinum-faint hover:bg-void-panel hover:text-platinum"
                >
                  <LogOut size={14} strokeWidth={1.75} aria-hidden />
                </button>
              </form>
            </div>
          ) : (
            <Link
              href={loginHref}
              className="desk-interactive hidden h-9 shrink-0 items-center gap-1.5 rounded border border-gold/50 bg-gold/12 px-3 text-xs font-semibold text-gold hover:bg-gold/20 sm:inline-flex"
            >
              <LogIn size={14} strokeWidth={1.75} aria-hidden />
              <span>Sign in</span>
            </Link>
          )}

          <button
            type="button"
            className="desk-interactive inline-flex h-11 w-11 shrink-0 items-center justify-center rounded border border-line bg-void-raised text-platinum-dim hover:border-line-strong hover:text-platinum xl:hidden"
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
          className="border-t border-line bg-rail px-4 py-4 sm:px-6 xl:hidden"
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
                      className={`desk-interactive flex min-h-11 items-center gap-2.5 rounded border px-3 py-2 text-sm font-medium ${
                        active
                          ? "border-gold/50 bg-void-panel text-gold"
                          : "border-transparent text-platinum-dim hover:bg-void-raised hover:text-platinum"
                      }`}
                    >
                      <Icon
                        size={16}
                        strokeWidth={1.75}
                        className={active ? "text-gold" : "text-platinum-faint"}
                        aria-hidden
                      />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="mx-auto mt-4 flex max-w-[1440px] flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <Link
              href="/status"
              onClick={() => setOpen(false)}
              className="desk-interactive inline-flex min-h-11 items-center gap-2 text-xs text-platinum-dim hover:text-platinum"
            >
              <ScanStatusBadge status={status} />
              <span className="font-mono-num">{lastRunLabel}</span>
            </Link>

            {userEmail ? (
              <div className="flex items-center gap-3">
                <span className="max-w-[180px] truncate text-xs text-platinum-dim">
                  {userEmail}
                </span>
                <form action={signOut}>
                  <button
                    type="submit"
                    className="desk-interactive inline-flex min-h-11 items-center gap-1.5 rounded border border-line bg-void-raised px-3 text-xs font-semibold text-platinum-dim hover:border-line-strong hover:text-platinum"
                  >
                    <LogOut size={14} strokeWidth={1.75} aria-hidden />
                    Sign out
                  </button>
                </form>
              </div>
            ) : (
              <Link
                href={loginHref}
                onClick={() => setOpen(false)}
                className="desk-interactive inline-flex min-h-11 items-center gap-1.5 rounded border border-gold/50 bg-gold/12 px-4 text-xs font-semibold text-gold hover:bg-gold/20"
              >
                <LogIn size={14} strokeWidth={1.75} aria-hidden />
                Sign in for Watchlist &amp; Stash
              </Link>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

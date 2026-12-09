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
  { href: "/", label: "Desk", icon: LayoutDashboard },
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
    label: "Live Session",
    links: [
      { href: "/", label: "Orbiter Desk", icon: LayoutDashboard },
      { href: "/flips", label: "Market Deals", icon: Sparkles },
      { href: "/watchlist", label: "Watchlist", icon: Star },
      { href: "/alerts", label: "Alerts", icon: Bell },
    ],
  },
  {
    label: "Farming Arsenal",
    links: [
      { href: "/syndicates", label: "Syndicates", icon: Shield },
      { href: "/ducats", label: "Baro Ducats", icon: Coins },
      { href: "/relics", label: "Void Relics", icon: Gem },
      { href: "/mods", label: "Mod Stash", icon: Layers },
    ],
  },
  {
    label: "Diagnostics",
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
    <header className="sticky top-0 z-30 border-b border-line-strong bg-rail">
      {/* Tier 1: Orbiter Telemetry Strip */}
      <div className="hidden border-b border-line bg-void-inset sm:block">
        <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="label-1 text-platinum-dim">Origin System · PC Market</span>
            <Link
              href="/status"
              aria-current={statusActive ? "page" : undefined}
              className={`desk-interactive inline-flex items-center gap-2 text-xs ${
                statusActive ? "text-cyan" : "text-platinum-faint hover:text-platinum"
              }`}
              title="View catalog scan diagnostics"
            >
              <ScanStatusBadge status={status} compact />
              <span className="font-mono-num">sync {lastRunLabel}</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {userEmail ? (
              <>
                <span
                  className="max-w-[200px] truncate text-xs text-platinum-dim"
                  title={userEmail}
                >
                  {userEmail}
                </span>
                <form action={signOut}>
                  <button
                    type="submit"
                    className="desk-interactive inline-flex items-center gap-1 text-xs font-semibold text-platinum-faint hover:text-cyan"
                  >
                    <LogOut size={12} strokeWidth={1.75} aria-hidden />
                    Sign out
                  </button>
                </form>
              </>
            ) : (
              <Link
                href={loginHref}
                className="desk-interactive inline-flex items-center gap-1.5 text-xs font-semibold text-cyan hover:text-cyan-bright"
              >
                <LogIn size={12} strokeWidth={1.75} aria-hidden />
                Sign in for Watchlist &amp; Stash
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Tier 2: Main Mode Console Rail */}
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-6">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="desk-interactive flex shrink-0 items-center gap-2.5 py-1 hover:opacity-90"
          >
            <BrandMark size={30} />
            <span className="font-display text-lg font-bold tracking-[0.08em] text-platinum uppercase">
              Tenno <span className="text-cyan">Desk</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary">
            {PRIMARY_LINKS.map((link) => {
              const active = isRouteActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`desk-interactive font-display inline-flex h-9 items-center px-3 text-xs font-bold tracking-[0.1em] uppercase wf-chamfer-sm ${
                    active
                      ? "bg-cyan text-void"
                      : "text-platinum-dim hover:bg-void-panel hover:text-platinum"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3 xl:flex-initial">
          <div className="min-w-0 flex-1 sm:max-w-[260px] xl:w-60 xl:flex-initial">
            <ItemSearch />
          </div>

          <button
            type="button"
            className="desk-interactive inline-flex h-11 w-11 shrink-0 items-center justify-center border border-line-strong bg-void-raised text-platinum-dim hover:border-cyan hover:text-cyan xl:hidden"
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
          className="border-t border-line-strong bg-void-inset px-4 py-4 sm:px-6 xl:hidden"
        >
          <div className="mx-auto grid max-w-[1440px] gap-4 sm:grid-cols-3">
            {DRAWER_GROUPS.map((group) => (
              <div key={group.label} className="flex flex-col gap-1">
                <span className="label-1 px-2 pb-1 text-cyan">{group.label}</span>
                {group.links.map((link) => {
                  const Icon = link.icon;
                  const active = isRouteActive(pathname, link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={`desk-interactive flex min-h-11 items-center gap-2.5 px-3 py-2 text-sm font-medium wf-chamfer-sm ${
                        active
                          ? "bg-cyan text-void font-semibold"
                          : "text-platinum-dim hover:bg-void-raised hover:text-platinum"
                      }`}
                    >
                      <Icon
                        size={16}
                        strokeWidth={1.75}
                        className={active ? "text-void" : "text-platinum-faint"}
                        aria-hidden
                      />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="mx-auto mt-4 flex max-w-[1440px] flex-wrap items-center justify-between gap-3 border-t border-line pt-4 sm:hidden">
            <Link
              href="/status"
              onClick={() => setOpen(false)}
              className="desk-interactive inline-flex min-h-11 items-center gap-2 text-xs text-platinum-dim hover:text-cyan"
            >
              <ScanStatusBadge status={status} />
              <span className="font-mono-num">{lastRunLabel}</span>
            </Link>

            {userEmail ? (
              <form action={signOut}>
                <button
                  type="submit"
                  className="desk-interactive inline-flex min-h-11 items-center gap-1.5 border border-line-strong bg-void-raised px-3 text-xs font-semibold text-platinum-dim hover:border-cyan hover:text-cyan"
                >
                  <LogOut size={14} strokeWidth={1.75} aria-hidden />
                  Sign out
                </button>
              </form>
            ) : (
              <Link
                href={loginHref}
                onClick={() => setOpen(false)}
                className="desk-interactive inline-flex min-h-11 items-center gap-1.5 bg-cyan px-4 text-xs font-bold tracking-wider text-void uppercase wf-chamfer-sm hover:bg-cyan-bright"
              >
                <LogIn size={14} strokeWidth={1.75} aria-hidden />
                Sign in
              </Link>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

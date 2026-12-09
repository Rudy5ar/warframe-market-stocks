"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ItemNameLink } from "@/components/ui/ItemNameLink";
import { DucatValue, PlatValue } from "@/components/ui/PlatValue";
import { RecBadge } from "@/components/ui/RecBadge";
import { WfmLink } from "@/components/ui/WfmLink";
import type {
  DucatBoardRow,
  MarketableModRow,
  ModStashRow,
  RelicBoardRow,
  SyndicateSection,
} from "@/lib/dashboard/types";

type BenchTab = "syndicates" | "ducats" | "relics" | "mods";

const TABS: Array<{ id: BenchTab; label: string; href: string; cta: string }> = [
  { id: "syndicates", label: "Syndicates 25k", href: "/syndicates", cta: "Full Syndicate board" },
  { id: "ducats", label: "Baro Ducats", href: "/ducats", cta: "Full Ducats board" },
  { id: "relics", label: "Unvaulted Relics", href: "/relics", cta: "All Relics" },
  { id: "mods", label: "Don't Dissolve", href: "/mods", cta: "Manage Mod Stash" },
];

export function HomeWorkbench({
  syndicates,
  ducatJunk,
  ducatSell,
  relics,
  stashListMods,
  fodderMods,
  signedIn,
}: {
  syndicates: SyndicateSection[];
  ducatJunk: DucatBoardRow[];
  ducatSell: DucatBoardRow[];
  relics: RelicBoardRow[];
  stashListMods: ModStashRow[];
  fodderMods: MarketableModRow[];
  signedIn: boolean;
}) {
  const [tab, setTab] = useState<BenchTab>("syndicates");
  const [selectedSyn, setSelectedSyn] = useState<string>("all");

  const activeMeta = TABS.find((t) => t.id === tab) ?? TABS[0];

  const syndicateMods = (() => {
    if (selectedSyn !== "all") {
      const section = syndicates.find((s) => s.syndicate === selectedSyn);
      return (section?.mods ?? []).slice(0, 10).map((mod) => ({
        ...mod,
        syndicateLabel: section?.syndicate ?? "",
      }));
    }

    const byUrl = new Map<
      string,
      {
        urlName: string;
        itemName: string;
        compat: string | null;
        thumb: string | null;
        lowestSell: number | null;
        syndicates: string[];
      }
    >();

    for (const section of syndicates) {
      for (const mod of section.mods) {
        if (mod.lowestSell === null) continue;
        const existing = byUrl.get(mod.urlName);
        if (existing) {
          existing.syndicates.push(section.syndicate);
        } else {
          byUrl.set(mod.urlName, {
            urlName: mod.urlName,
            itemName: mod.itemName,
            compat: mod.compat,
            thumb: mod.thumb,
            lowestSell: mod.lowestSell,
            syndicates: [section.syndicate],
          });
        }
      }
    }

    return [...byUrl.values()]
      .sort((a, b) => (b.lowestSell ?? -1) - (a.lowestSell ?? -1))
      .slice(0, 6)
      .map((entry) => ({
        urlName: entry.urlName,
        itemName: entry.itemName,
        compat: entry.compat,
        thumb: entry.thumb,
        lowestSell: entry.lowestSell,
        syndicateLabel: entry.syndicates.join(" · "),
      }));
  })();

  return (
    <section className="overflow-hidden border border-line-strong bg-void-raised">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-strong bg-void-inset px-4 py-3 sm:px-5">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Farming arsenal"
        >
          {TABS.map((t) => {
            const active = t.id === tab;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`desk-interactive font-display min-h-9 px-3 py-1.5 text-xs font-bold tracking-wider uppercase wf-chamfer-sm ${
                  active
                    ? "bg-cyan text-void"
                    : "border border-line text-platinum-dim hover:border-cyan/60 hover:text-platinum"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <Link
          href={activeMeta.href}
          className="desk-interactive font-display inline-flex min-h-9 items-center gap-1.5 text-xs font-bold tracking-wider text-cyan uppercase hover:text-cyan-bright"
        >
          {activeMeta.cta}
          <ArrowRight size={13} strokeWidth={1.75} aria-hidden />
        </Link>
      </div>

      {tab === "syndicates" ? (
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-1.5 border-b border-line bg-rail px-4 py-3 sm:px-5">
            <button
              type="button"
              onClick={() => setSelectedSyn("all")}
              className={`desk-interactive font-display min-h-8 px-2.5 py-1 text-xs font-bold tracking-wider uppercase wf-chamfer-sm ${
                selectedSyn === "all"
                  ? "bg-cyan/18 text-cyan border border-cyan/60"
                  : "border border-line bg-void-inset text-platinum-dim hover:border-line-strong hover:text-platinum"
              }`}
            >
              All 6
            </button>
            {syndicates.map((section) => {
              const active = selectedSyn === section.syndicate;
              return (
                <button
                  key={section.syndicate}
                  type="button"
                  onClick={() => setSelectedSyn(section.syndicate)}
                  className={`desk-interactive font-display min-h-8 px-2.5 py-1 text-xs font-bold tracking-wider uppercase wf-chamfer-sm ${
                    active
                      ? "bg-cyan/18 text-cyan border border-cyan/60"
                      : "border border-line bg-void-inset text-platinum-dim hover:border-line-strong hover:text-platinum"
                  }`}
                >
                  {section.syndicate}
                </button>
              );
            })}
          </div>

          <div className="grid divide-y divide-line lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            <div className="flex min-w-0 flex-col divide-y divide-line/60 px-4 sm:px-5">
              {selectedSyn === "all" ? (
                <div className="label-1 py-3 text-cyan">Top 25k Standing Cash-Ins</div>
              ) : null}
              {syndicateMods.slice(0, 5).map((mod) => (
                <div
                  key={`${mod.urlName}-${mod.syndicateLabel}`}
                  className="flex min-w-0 items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <ItemNameLink urlName={mod.urlName} name={mod.itemName} thumb={mod.thumb} />
                    <p className="caption-1 mt-0.5 truncate pl-12">
                      {mod.compat ? `${mod.compat} · ` : ""}
                      {mod.syndicateLabel}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <PlatValue
                      value={mod.lowestSell}
                      className="border border-cyan/40 bg-cyan/10 px-2 py-1 text-xs font-semibold text-platinum"
                    />
                    <WfmLink urlName={mod.urlName} itemName={mod.itemName} />
                  </div>
                </div>
              ))}
            </div>

            {selectedSyn === "all" ? (
              <div className="flex min-w-0 flex-col divide-y divide-line/60 px-4 sm:px-5">
                <div className="flex items-center justify-between py-3">
                  <span className="label-1 text-gold">Baro Ducats Split</span>
                  <Link
                    href="/ducats"
                    className="font-display text-xs font-bold tracking-wider text-cyan uppercase hover:underline"
                  >
                    All tiers →
                  </Link>
                </div>
                {[...ducatJunk.slice(0, 3), ...ducatSell.slice(0, 2)].map((row) => (
                  <div
                    key={row.urlName}
                    className="flex min-w-0 items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <ItemNameLink urlName={row.urlName} name={row.itemName} thumb={row.thumb} />
                      <div className="caption-1 mt-0.5 flex items-center gap-2 pl-12">
                        <DucatValue value={row.ducats} className="text-gold" />
                        <span>·</span>
                        <PlatValue value={row.lowestSell} />
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono-num text-xs font-semibold text-platinum">
                        {row.ducatsPerPlat !== null ? `${row.ducatsPerPlat.toFixed(1)} d/p` : "—"}
                      </span>
                      <span className="hidden sm:inline-block">
                        <RecBadge recommendation={row.recommendation} />
                      </span>
                      <WfmLink urlName={row.urlName} itemName={row.itemName} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-w-0 flex-col divide-y divide-line/60 px-4 sm:px-5">
                {syndicateMods.slice(5, 10).map((mod) => (
                  <div
                    key={`${mod.urlName}-${mod.syndicateLabel}`}
                    className="flex min-w-0 items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <ItemNameLink urlName={mod.urlName} name={mod.itemName} thumb={mod.thumb} />
                      <p className="caption-1 mt-0.5 truncate pl-12">
                        {mod.compat ?? mod.syndicateLabel}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <PlatValue
                        value={mod.lowestSell}
                        className="border border-cyan/40 bg-cyan/10 px-2 py-1 text-xs font-semibold text-platinum"
                      />
                      <WfmLink urlName={mod.urlName} itemName={mod.itemName} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {tab === "ducats" ? (
        <div className="grid divide-y divide-line lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <div className="flex flex-col divide-y divide-line/60 px-4 sm:px-5">
            <div className="label-1 py-3 text-teal">Best Baro Fodder (≥ 12 d/p)</div>
            {ducatJunk.slice(0, 6).map((row) => (
              <div key={row.urlName} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <ItemNameLink urlName={row.urlName} name={row.itemName} thumb={row.thumb} />
                  <div className="caption-1 mt-0.5 flex items-center gap-2 pl-12">
                    <DucatValue value={row.ducats} className="text-gold" />
                    <span>·</span>
                    <PlatValue value={row.lowestSell} />
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono-num text-sm font-semibold text-teal">
                    {row.ducatsPerPlat !== null ? `${row.ducatsPerPlat.toFixed(1)} d/p` : "—"}
                  </span>
                  <WfmLink urlName={row.urlName} itemName={row.itemName} />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col divide-y divide-line/60 px-4 sm:px-5">
            <div className="label-1 py-3 text-gold">Keep to Sell for Plat (&lt; 8 d/p)</div>
            {ducatSell.slice(0, 6).map((row) => (
              <div key={row.urlName} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <ItemNameLink urlName={row.urlName} name={row.itemName} thumb={row.thumb} />
                  <div className="caption-1 mt-0.5 flex items-center gap-2 pl-12">
                    <DucatValue value={row.ducats} className="text-gold" />
                    <span>·</span>
                    <PlatValue value={row.lowestSell} />
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono-num text-sm font-semibold text-gold">
                    {row.ducatsPerPlat !== null ? `${row.ducatsPerPlat.toFixed(1)} d/p` : "—"}
                  </span>
                  <WfmLink urlName={row.urlName} itemName={row.itemName} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "relics" ? (
        <div className="grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {[relics.slice(0, 4), relics.slice(4, 8)].map((col, idx) => (
            <div key={idx} className="flex flex-col divide-y divide-line/60 px-4 sm:px-5">
              {col.map((relic) => (
                <Link
                  key={relic.name}
                  href={`/relics?era=${encodeURIComponent(relic.era)}&vaulted=unvaulted`}
                  className="desk-row flex items-center justify-between gap-3 py-3.5 hover:bg-void-panel/60"
                >
                  <div>
                    <div className="font-medium text-platinum">{relic.name}</div>
                    <p className="font-mono-num caption-1 mt-0.5">
                      {relic.era} · Intact{" "}
                      {relic.intactEv !== null ? `${Math.round(relic.intactEv)}p` : "—"} ·{" "}
                      {relic.pricedDrops}/{relic.totalDrops} drops priced
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 border border-gold/45 bg-gold/10 px-2.5 py-1 text-sm font-semibold text-gold">
                    <PlatValue value={relic.radiantEv} />
                    <span className="font-display text-xs font-bold tracking-wider text-gold/80 uppercase">
                      EV
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      ) : null}

      {tab === "mods" ? (
        <div className="grid divide-y divide-line lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <div className="flex flex-col divide-y divide-line/60 px-4 sm:px-5">
            <div className="label-1 py-3 text-cyan">Your Mod Stash (worth listing)</div>
            {stashListMods.length === 0 ? (
              <div className="body-1 py-6">
                {signedIn ? (
                  <>
                    No stash mods worth listing yet.{" "}
                    <Link href="/mods" className="font-semibold text-cyan hover:underline">
                      Add excess mods →
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/login?next=/mods" className="font-semibold text-cyan hover:underline">
                      Sign in
                    </Link>{" "}
                    to track excess mods and see what to list vs dissolve.
                  </>
                )}
              </div>
            ) : (
              stashListMods.map((mod) => (
                <div key={mod.urlName} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <ItemNameLink
                      urlName={mod.urlName}
                      name={mod.itemName ?? mod.urlName}
                      thumb={mod.thumb}
                    />
                    <p className="font-mono-num caption-1 mt-0.5 pl-12">
                      Qty {mod.quantity} · {mod.endo ?? "—"} endo if dissolved
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <PlatValue value={mod.lowestSell} className="text-sm font-semibold text-platinum" />
                    <WfmLink urlName={mod.urlName} itemName={mod.itemName ?? mod.urlName} />
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex flex-col divide-y divide-line/60 px-4 sm:px-5">
            <div className="label-1 py-3">Casual rare drops worth listing</div>
            {fodderMods.slice(0, 6).map((mod) => (
              <div key={mod.urlName} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <ItemNameLink urlName={mod.urlName} name={mod.itemName} thumb={mod.thumb} />
                  <p className="font-mono-num caption-1 mt-0.5 pl-12">
                    {mod.rarity ?? "Mod"} · {mod.endo ?? "—"} endo
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <PlatValue value={mod.lowestSell} className="text-sm font-semibold text-platinum" />
                  <WfmLink urlName={mod.urlName} itemName={mod.itemName} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

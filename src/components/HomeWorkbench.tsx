"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { CopyWhisperButton } from "@/components/ui/CopyWhisperButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ItemNameLink } from "@/components/ui/ItemNameLink";
import { DucatValue, PlatValue } from "@/components/ui/PlatValue";
import { WfmLink } from "@/components/ui/WfmLink";
import type { DealRow, DucatBoardRow, RelicBoardRow } from "@/lib/dashboard/types";
import { formatPlatinum, formatRelativeTime } from "@/lib/format";

type BenchTab = "ducats" | "relics" | "deals";

const TABS: Array<{ id: BenchTab; label: string; href: string; cta: string }> = [
  { id: "ducats", label: "Baro Ducats", href: "/ducats", cta: "Full Ducats board" },
  { id: "relics", label: "Unvaulted Relics", href: "/relics", cta: "All Relics" },
  { id: "deals", label: "Live Deals", href: "/flips", cta: "All Deals" },
];

export function HomeWorkbench({
  ducatJunk,
  ducatSell,
  relics,
  liveDeals,
}: {
  ducatJunk: DucatBoardRow[];
  ducatSell: DucatBoardRow[];
  relics: RelicBoardRow[];
  liveDeals: DealRow[];
}) {
  const [tab, setTab] = useState<BenchTab>("ducats");
  const activeMeta = TABS.find((t) => t.id === tab) ?? TABS[0];

  return (
    <section
      aria-label="Other market boards"
      className="overflow-hidden rounded border border-line/70 bg-void-raised"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-rail px-3 sm:px-4">
        <div
          className="flex flex-wrap items-center gap-1"
          role="tablist"
          aria-label="Secondary market boards"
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
                className={`desk-interactive relative h-10 px-2.5 text-xs font-medium ${
                  active ? "text-platinum" : "text-platinum-dim hover:text-platinum"
                }`}
              >
                {t.label}
                {t.id === "deals" && liveDeals.length > 0 ? (
                  <span className="font-mono-num ml-1.5 text-[11px] text-teal">
                    {liveDeals.length}
                  </span>
                ) : null}
                {active ? (
                  <span
                    aria-hidden
                    className="absolute right-2.5 bottom-0 left-2.5 h-[2px] bg-cyan"
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        <Link
          href={activeMeta.href}
          className="desk-interactive inline-flex h-8 items-center gap-1 text-xs text-platinum-dim hover:text-cyan"
        >
          {activeMeta.cta}
          <ArrowRight size={12} strokeWidth={1.75} aria-hidden />
        </Link>
      </div>

      {tab === "ducats" ? (
        <div className="grid divide-y divide-line/50 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <div className="flex flex-col divide-y divide-line/40 px-4 sm:px-5">
            <div className="label-1 py-3 text-teal">Best Baro fodder (≥ 12 d/p)</div>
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

          <div className="flex flex-col divide-y divide-line/40 px-4 sm:px-5">
            <div className="label-1 py-3 text-gold">Keep to sell for plat (&lt; 8 d/p)</div>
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
        <div className="grid divide-y divide-line/50 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {[relics.slice(0, 4), relics.slice(4, 8)].map((col, idx) => (
            <div key={idx} className="flex flex-col divide-y divide-line/40 px-4 sm:px-5">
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
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-gold">
                    <PlatValue value={relic.radiantEv} />
                    <span className="text-xs font-medium text-gold/80">EV</span>
                  </span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      ) : null}

      {tab === "deals" ? (
        <div className="p-4 sm:p-5">
          {liveDeals.length === 0 ? (
            <EmptyState>
              No verified underpriced Prime/base listings posted in the last minute.{" "}
              <Link href="/flips?mode=cheap" className="font-semibold text-cyan hover:underline">
                Browse 48h catalog discounts →
              </Link>
            </EmptyState>
          ) : (
            <div className="flex flex-col divide-y divide-line/40">
              {liveDeals.slice(0, 6).map((deal) => (
                <div
                  key={`${deal.urlName}-${deal.sellerName ?? ""}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <ItemNameLink urlName={deal.urlName} name={deal.itemName} thumb={deal.thumb} />
                    <p className="font-mono-num caption-1 mt-0.5 pl-12">
                      {deal.median48h !== null
                        ? `avg ${formatPlatinum(Math.round(deal.median48h))} · `
                        : ""}
                      {deal.volume48h} vol · {formatRelativeTime(deal.scannedAt)}
                      {deal.sellerName ? ` · ${deal.sellerName}` : ""}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right">
                      <PlatValue
                        value={deal.lowestSell}
                        className="text-sm font-semibold text-gold"
                      />
                      {deal.diffPct !== null ? (
                        <div className="font-mono-num text-xs font-medium text-teal">
                          {deal.diffPct}%
                        </div>
                      ) : null}
                    </div>
                    {deal.whisper ? <CopyWhisperButton whisper={deal.whisper} compact /> : null}
                    <WfmLink urlName={deal.urlName} itemName={deal.itemName} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}

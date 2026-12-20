"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, RefreshCw } from "lucide-react";

import { SyndicateSyncButton } from "@/components/SyndicateSyncButton";
import { CopyNameButton } from "@/components/ui/CopyNameButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterInput, useTextFilter } from "@/components/ui/FilterInput";
import { ItemNameLink } from "@/components/ui/ItemNameLink";
import { PlatValue } from "@/components/ui/PlatValue";
import { TableShell, Th, Tr } from "@/components/ui/TableShell";
import { WfmLink } from "@/components/ui/WfmLink";
import { SYNDICATES, syndicateSlug } from "@/lib/dashboard/syndicates";
import type { SyndicateAugmentRow, SyndicateSection } from "@/lib/dashboard/types";
import { formatDateTime, formatRelativeTime, formatVolume } from "@/lib/format";
import { nextSellPrice } from "@/lib/market/spread";

const STORAGE_KEY = "tenno_desk_hidden_syndicates_v1";
const ALL_SLUGS = SYNDICATES.map(syndicateSlug);
const LEFT_THREE_SLUGS = new Set([
  syndicateSlug("Steel Meridian"),
  syndicateSlug("Arbiters of Hexis"),
  syndicateSlug("Cephalon Suda"),
]);
const RIGHT_THREE_SLUGS = new Set([
  syndicateSlug("The Perrin Sequence"),
  syndicateSlug("Red Veil"),
  syndicateSlug("New Loka"),
]);

const SHORT_NAME: Record<string, string> = {
  "Steel Meridian": "Steel Meridian",
  "Arbiters of Hexis": "Arbiters",
  "Cephalon Suda": "Suda",
  "The Perrin Sequence": "Perrin",
  "Red Veil": "Red Veil",
  "New Loka": "New Loka",
};

type SortMode = "sell" | "median" | "volume";
type MinVolMode = 5 | 15 | 0;
type ViewMode = "ranked" | "grouped";

interface LiveOverride {
  lowestSell: number | null;
  topSells?: number[];
  highestBuy: number | null;
  spread?: number | null;
  scannedAt: string;
}

interface VerifyResponse {
  ok: boolean;
  cached?: boolean;
  error?: string;
  items?: Array<{
    urlName: string;
    lowestSell: number | null;
    topSells?: number[];
    highestBuy: number | null;
    spread?: number | null;
    scannedAt: string;
  }>;
}

interface UnifiedModRow extends SyndicateAugmentRow {
  syndicates: string[];
  topSells?: number[];
}

function FreshnessCell({ scannedAt, isLive }: { scannedAt: string | null; isLive: boolean }) {
  if (isLive) {
    return (
      <span className="text-xs font-medium text-teal" title={formatDateTime(scannedAt)}>
        Live
      </span>
    );
  }
  if (!scannedAt) {
    return <span className="font-mono-num caption-1">—</span>;
  }
  const ageMs = Date.now() - new Date(scannedAt).getTime();
  const isStale = ageMs > 4 * 60 * 60 * 1000;
  return (
    <span
      className={`font-mono-num text-xs ${isStale ? "text-amber" : "text-platinum-faint"}`}
      title={formatDateTime(scannedAt)}
    >
      {formatRelativeTime(scannedAt)}
    </span>
  );
}

function VolumeCell({ volume }: { volume: number | null }) {
  if (volume === null) {
    return <span className="font-mono-num caption-1">—</span>;
  }
  const tone = volume >= 15 ? "text-teal" : volume < 5 ? "text-amber" : "text-platinum-dim";
  return (
    <span
      className={`font-mono-num text-xs ${tone}`}
      title={volume < 5 ? "Low 48h volume (may take a while to sell)" : `${volume} trades in 48h`}
    >
      {formatVolume(volume)}
    </span>
  );
}

function SellLadderCell({
  lowestSell,
  spread,
  topSells,
  highlight,
}: {
  lowestSell: number | null;
  spread: number | null;
  topSells?: number[];
  highlight?: boolean;
}) {
  const nextAsk = nextSellPrice(lowestSell, spread);
  const ladder =
    topSells && topSells.length >= 2
      ? topSells.slice(1).map((p) => `${p}p`).join(" / ")
      : nextAsk !== null && lowestSell !== null && nextAsk !== lowestSell
        ? `next ${nextAsk}p`
        : null;

  return (
    <div className="flex items-baseline justify-end gap-1.5">
      <PlatValue
        value={lowestSell}
        className={`font-semibold ${highlight ? "text-gold" : "text-platinum"}`}
      />
      {ladder ? <span className="font-mono-num text-[11px] text-platinum-faint">{ladder}</span> : null}
    </div>
  );
}

function compareMods<T extends SyndicateAugmentRow>(a: T, b: T, sort: SortMode): number {
  if (sort === "median") {
    return (
      (b.median48h ?? -1) - (a.median48h ?? -1) ||
      (b.lowestSell ?? -1) - (a.lowestSell ?? -1) ||
      (b.volume48h ?? -1) - (a.volume48h ?? -1) ||
      a.itemName.localeCompare(b.itemName)
    );
  }
  if (sort === "volume") {
    return (
      (b.volume48h ?? -1) - (a.volume48h ?? -1) ||
      (b.lowestSell ?? -1) - (a.lowestSell ?? -1) ||
      a.itemName.localeCompare(b.itemName)
    );
  }
  return (
    (b.lowestSell ?? -1) - (a.lowestSell ?? -1) ||
    (b.volume48h ?? -1) - (a.volume48h ?? -1) ||
    (b.median48h ?? -1) - (a.median48h ?? -1) ||
    a.itemName.localeCompare(b.itemName)
  );
}

function pickHeadlineMod(mods: SyndicateAugmentRow[], minVol: MinVolMode): SyndicateAugmentRow | null {
  const priced = mods.filter((mod) => mod.lowestSell !== null);
  if (priced.length === 0) return null;
  const liquid = minVol > 0 ? priced.filter((mod) => (mod.volume48h ?? 0) >= minVol) : priced;
  const pool = liquid.length > 0 ? liquid : priced;
  return [...pool].sort((a, b) => compareMods(a, b, "sell"))[0] ?? null;
}

export function SyndicateBrowser({
  sections,
  initialHidden,
  canSync = false,
  compact = false,
}: {
  sections: SyndicateSection[];
  initialHidden: string[];
  canSync?: boolean;
  compact?: boolean;
}) {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set(initialHidden));
  const [sort, setSort] = useState<SortMode>("sell");
  const [minVol, setMinVol] = useState<MinVolMode>(5);
  const [view, setView] = useState<ViewMode>("ranked");
  const [showAllRows, setShowAllRows] = useState(false);

  const [liveOverrides, setLiveOverrides] = useState<Record<string, LiveOverride>>({});
  const [verifyingKey, setVerifyingKey] = useState<string | null>(null);
  const [verifyFeedback, setVerifyFeedback] = useState<
    Record<string, { text: string; isError?: boolean }>
  >({});

  useEffect(() => {
    if (initialHidden.length > 0) return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return;
      const valid = parsed.filter(
        (slug): slug is string => typeof slug === "string" && ALL_SLUGS.includes(slug),
      );
      if (valid.length > 0 && valid.length < ALL_SLUGS.length) {
        setHidden(new Set(valid));
      }
    } catch {
      // Ignore storage errors in restricted browser contexts.
    }
  }, [initialHidden]);

  const liveUrls = useMemo(() => new Set(Object.keys(liveOverrides)), [liveOverrides]);

  const mergedSections = useMemo(() => {
    if (Object.keys(liveOverrides).length === 0) return sections;
    return sections.map((section) => {
      let touched = false;
      const mods = section.mods.map((mod) => {
        const override = liveOverrides[mod.urlName];
        if (!override) return mod;
        touched = true;
        return {
          ...mod,
          lowestSell: override.lowestSell,
          highestBuy: override.highestBuy,
          spread: override.spread ?? mod.spread,
          scannedAt: override.scannedAt,
        };
      });
      return touched
        ? { ...section, mods: [...mods].sort((a, b) => compareMods(a, b, "sell")), unscanned: false }
        : section;
    });
  }, [sections, liveOverrides]);

  const visibleSections = useMemo(
    () => mergedSections.filter((section) => !hidden.has(syndicateSlug(section.syndicate))),
    [mergedSections, hidden],
  );

  const unifiedMods = useMemo<UnifiedModRow[]>(() => {
    const byUrl = new Map<string, UnifiedModRow>();
    for (const section of visibleSections) {
      for (const mod of section.mods) {
        const existing = byUrl.get(mod.urlName);
        if (existing) {
          existing.syndicates.push(section.syndicate);
        } else {
          byUrl.set(mod.urlName, {
            ...mod,
            syndicates: [section.syndicate],
            topSells: liveOverrides[mod.urlName]?.topSells,
          });
        }
      }
    }

    return [...byUrl.values()]
      .filter((mod) => minVol === 0 || (mod.volume48h ?? 0) >= minVol)
      .sort((a, b) => compareMods(a, b, sort));
  }, [visibleSections, minVol, sort, liveOverrides]);

  const { query, setQuery, filtered: filteredUnified } = useTextFilter(
    unifiedMods,
    (mod) => `${mod.itemName} ${mod.urlName} ${mod.compat ?? ""} ${mod.syndicates.join(" ")}`,
  );

  function persistSelection(next: ReadonlySet<string>) {
    setHidden(next);
    setShowAllRows(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    } catch {
      // Ignore storage errors.
    }
    if (!compact) {
      const href = next.size === 0 ? "/syndicates" : `/syndicates?hide=${[...next].join(",")}`;
      window.history.replaceState(null, "", href);
    }
  }

  function toggleSyndicate(slug: string) {
    const next = new Set(hidden);
    if (next.has(slug)) {
      next.delete(slug);
    } else {
      next.add(slug);
    }
    persistSelection(next);
  }

  function applyPreset(preset: "all" | "left3" | "right3") {
    if (preset === "all") {
      persistSelection(new Set());
      return;
    }
    const keep = preset === "left3" ? LEFT_THREE_SLUGS : RIGHT_THREE_SLUGS;
    persistSelection(new Set(ALL_SLUGS.filter((slug) => !keep.has(slug))));
  }

  const activeSlugs = useMemo(() => ALL_SLUGS.filter((slug) => !hidden.has(slug)), [hidden]);
  const isLeft3Active =
    activeSlugs.length === 3 && activeSlugs.every((slug) => LEFT_THREE_SLUGS.has(slug));
  const isRight3Active =
    activeSlugs.length === 3 && activeSlugs.every((slug) => RIGHT_THREE_SLUGS.has(slug));
  const isAll6Active = hidden.size === 0;

  async function runVerify(
    key: string,
    payload: { syndicate?: string; urlNames?: string[]; scopeKey?: string },
  ) {
    if (verifyingKey) return;
    setVerifyingKey(key);
    setVerifyFeedback((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
    try {
      const res = await fetch("/api/syndicates/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as VerifyResponse;
      if (!res.ok || !data.ok) {
        setVerifyFeedback((prev) => ({
          ...prev,
          [key]: { text: data.error ?? "Live check failed", isError: true },
        }));
        return;
      }
      const nextOverrides: Record<string, LiveOverride> = {};
      for (const item of data.items ?? []) {
        nextOverrides[item.urlName] = {
          lowestSell: item.lowestSell,
          topSells: item.topSells,
          highestBuy: item.highestBuy,
          spread: item.spread,
          scannedAt: item.scannedAt,
        };
      }
      setLiveOverrides((prev) => ({ ...prev, ...nextOverrides }));
      setVerifyFeedback((prev) => ({
        ...prev,
        [key]: {
          text: data.cached ? "Fresh (<3m)" : `Checked ${data.items?.length ?? 0} live`,
        },
      }));
    } catch {
      setVerifyFeedback((prev) => ({
        ...prev,
        [key]: { text: "Network error", isError: true },
      }));
    } finally {
      setVerifyingKey(null);
    }
  }

  function handleVerifyLeaderboard() {
    const topUrls = filteredUnified.slice(0, 12).map((mod) => mod.urlName);
    if (topUrls.length === 0) return;
    void runVerify("leaderboard", {
      urlNames: topUrls,
      scopeKey: `${activeSlugs.join(",")}:${sort}:${minVol}`,
    });
  }

  const pageLimit = compact ? 15 : 40;
  const displayedUnified = showAllRows ? filteredUnified : filteredUnified.slice(0, pageLimit);
  const leaderboardFeedback = verifyFeedback["leaderboard"];

  return (
    <div className="flex flex-col gap-3">
      {/* Compact Syndicate Selector Bar (no bloated card grid) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Syndicates">
          {mergedSections.map((section) => {
            const slug = syndicateSlug(section.syndicate);
            const isActive = !hidden.has(slug);
            const topMod = pickHeadlineMod(section.mods, minVol);
            return (
              <button
                key={slug}
                type="button"
                onClick={() => toggleSyndicate(slug)}
                aria-pressed={isActive}
                title={
                  topMod
                    ? `${section.syndicate} top: ${topMod.itemName} (${topMod.lowestSell ?? "—"}p)`
                    : section.syndicate
                }
                className={`desk-interactive inline-flex h-8 items-center gap-2 rounded border px-2.5 text-xs ${
                  isActive
                    ? "border-gold/50 bg-void-panel text-platinum"
                    : "border-line bg-void-inset text-platinum-faint hover:border-line-strong hover:text-platinum-dim"
                }`}
              >
                <span className="font-medium">{SHORT_NAME[section.syndicate] ?? section.syndicate}</span>
                {topMod?.lowestSell != null ? (
                  <span
                    className={`font-mono-num text-[11px] ${
                      isActive ? "text-gold" : "text-platinum-faint"
                    }`}
                  >
                    {topMod.lowestSell}p
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => applyPreset("left3")}
            className={`desk-interactive hover:text-platinum ${
              isLeft3Active ? "font-semibold text-gold" : "text-platinum-faint"
            }`}
          >
            Left 3
          </button>
          <span className="text-line-strong">/</span>
          <button
            type="button"
            onClick={() => applyPreset("right3")}
            className={`desk-interactive hover:text-platinum ${
              isRight3Active ? "font-semibold text-gold" : "text-platinum-faint"
            }`}
          >
            Right 3
          </button>
          <span className="text-line-strong">/</span>
          <button
            type="button"
            onClick={() => applyPreset("all")}
            className={`desk-interactive hover:text-platinum ${
              isAll6Active ? "font-semibold text-gold" : "text-platinum-faint"
            }`}
          >
            All 6
          </button>
        </div>
      </div>

      {/* Single-Row Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-y border-line py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <FilterInput
            value={query}
            onChange={setQuery}
            placeholder="Filter augments or frames…"
          />

          <div className="flex items-center gap-1 text-xs">
            <span className="mr-1 text-platinum-faint">Vol</span>
            {(
              [
                [5, "5+"],
                [15, "15+"],
                [0, "All"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setMinVol(value)}
                aria-pressed={minVol === value}
                className={`desk-interactive h-7 rounded px-2 text-xs ${
                  minVol === value
                    ? "bg-void-panel font-medium text-platinum"
                    : "text-platinum-dim hover:text-platinum"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 text-xs">
            <span className="mr-1 text-platinum-faint">Sort</span>
            {(
              [
                ["sell", "Sell"],
                ["median", "Median"],
                ["volume", "Volume"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setSort(value)}
                aria-pressed={sort === value}
                className={`desk-interactive h-7 rounded px-2 text-xs ${
                  sort === value
                    ? "bg-void-panel font-medium text-platinum"
                    : "text-platinum-dim hover:text-platinum"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!compact ? (
            <div className="flex items-center gap-1 text-xs">
              <button
                type="button"
                onClick={() => setView("ranked")}
                aria-pressed={view === "ranked"}
                className={`desk-interactive h-7 rounded px-2 text-xs ${
                  view === "ranked"
                    ? "bg-void-panel font-medium text-platinum"
                    : "text-platinum-dim hover:text-platinum"
                }`}
              >
                Ranked ({filteredUnified.length})
              </button>
              <button
                type="button"
                onClick={() => setView("grouped")}
                aria-pressed={view === "grouped"}
                className={`desk-interactive h-7 rounded px-2 text-xs ${
                  view === "grouped"
                    ? "bg-void-panel font-medium text-platinum"
                    : "text-platinum-dim hover:text-platinum"
                }`}
              >
                Grouped
              </button>
            </div>
          ) : (
            <Link
              href="/syndicates"
              className="desk-interactive text-xs text-platinum-dim hover:text-gold"
            >
              All {filteredUnified.length} →
            </Link>
          )}

          {leaderboardFeedback ? (
            <span
              className={`inline-flex items-center gap-1 text-xs ${
                leaderboardFeedback.isError ? "text-red" : "text-teal"
              }`}
            >
              {leaderboardFeedback.isError ? null : <Check size={12} strokeWidth={2} aria-hidden />}
              {leaderboardFeedback.text}
            </span>
          ) : null}

          <button
            type="button"
            onClick={handleVerifyLeaderboard}
            disabled={verifyingKey !== null || filteredUnified.length === 0}
            className="desk-interactive inline-flex h-8 items-center gap-1.5 rounded bg-gold px-3 text-xs font-semibold text-void hover:bg-gold-bright disabled:opacity-50"
          >
            {verifyingKey === "leaderboard" ? (
              <>
                <RefreshCw size={12} strokeWidth={2} className="animate-spin" aria-hidden />
                Checking…
              </>
            ) : (
              "Verify top 12 live"
            )}
          </button>
        </div>
      </div>

      {/* Main Content */}
      {visibleSections.length === 0 ? (
        <EmptyState>
          No syndicates selected.{" "}
          <button
            type="button"
            onClick={() => applyPreset("all")}
            className="font-medium text-gold hover:underline"
          >
            Show all 6
          </button>
        </EmptyState>
      ) : compact || view === "ranked" ? (
        filteredUnified.length === 0 ? (
          <EmptyState>
            No augments match this filter.{" "}
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setMinVol(0);
              }}
              className="font-medium text-gold hover:underline"
            >
              Reset filters
            </button>
          </EmptyState>
        ) : (
          <div className="flex flex-col gap-2.5">
            <TableShell minWidth="780px">
              <thead>
                <tr>
                  <Th className="w-9">#</Th>
                  <Th>Augment</Th>
                  <Th>Syndicate</Th>
                  <Th>Frame / Weapon</Th>
                  <Th align="right">Lowest sell</Th>
                  <Th align="right">Buy</Th>
                  <Th align="right">48h med</Th>
                  <Th align="right">48h vol</Th>
                  <Th align="right">Age</Th>
                  <Th align="right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {displayedUnified.map((mod, idx) => (
                  <Tr key={mod.urlName}>
                    <td className="font-mono-num px-3 py-2 text-xs text-platinum-faint">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2">
                      <ItemNameLink urlName={mod.urlName} name={mod.itemName} thumb={mod.thumb} />
                    </td>
                    <td className="px-3 py-2 text-xs text-platinum-dim">
                      {mod.syndicates.map((s) => SHORT_NAME[s] ?? s).join(", ")}
                    </td>
                    <td className="px-3 py-2 text-xs text-platinum-dim">{mod.compat ?? "—"}</td>
                    <td className="px-3 py-2 text-right">
                      <SellLadderCell
                        lowestSell={mod.lowestSell}
                        spread={mod.spread}
                        topSells={mod.topSells}
                        highlight={idx < 3}
                      />
                    </td>
                    <td className="px-3 py-2 text-right">
                      <PlatValue value={mod.highestBuy} className="text-platinum-dim" />
                    </td>
                    <td className="px-3 py-2 text-right">
                      <PlatValue
                        value={mod.median48h !== null ? Math.round(mod.median48h) : null}
                        className="text-platinum-dim"
                      />
                    </td>
                    <td className="px-3 py-2 text-right">
                      <VolumeCell volume={mod.volume48h} />
                    </td>
                    <td className="px-3 py-2 text-right">
                      <FreshnessCell scannedAt={mod.scannedAt} isLive={liveUrls.has(mod.urlName)} />
                    </td>
                    <td className="px-3 py-2 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <CopyNameButton value={mod.itemName} />
                        <WfmLink urlName={mod.urlName} itemName={mod.itemName} />
                      </div>
                    </td>
                  </Tr>
                ))}
              </tbody>
            </TableShell>

            {filteredUnified.length > pageLimit ? (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllRows((prev) => !prev)}
                  className="desk-interactive inline-flex h-8 items-center rounded border border-line px-3 text-xs text-platinum-dim hover:border-line-strong hover:text-platinum"
                >
                  {showAllRows
                    ? `Show top ${pageLimit}`
                    : `Show all ${filteredUnified.length}`}
                </button>
              </div>
            ) : null}
          </div>
        )
      ) : (
        <div className="flex flex-col gap-5">
          {visibleSections.map((section) => {
            const slug = syndicateSlug(section.syndicate);
            const isVerifying = verifyingKey === slug;
            const feedback = verifyFeedback[slug];
            const sectionMods = section.mods
              .filter((mod) => minVol === 0 || (mod.volume48h ?? 0) >= minVol)
              .filter((mod) => {
                const q = query.trim().toLowerCase();
                if (!q) return true;
                return `${mod.itemName} ${mod.urlName} ${mod.compat ?? ""}`
                  .toLowerCase()
                  .includes(q);
              })
              .sort((a, b) => compareMods(a, b, sort));

            return (
              <section key={section.syndicate} className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h2 className="heading-2">{section.syndicate}</h2>
                    <span className="font-mono-num caption-1">{sectionMods.length}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {feedback ? (
                      <span
                        className={`inline-flex items-center gap-1 text-xs ${
                          feedback.isError ? "text-red" : "text-teal"
                        }`}
                      >
                        {feedback.isError ? null : <Check size={12} strokeWidth={2} aria-hidden />}
                        {feedback.text}
                      </span>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => void runVerify(slug, { syndicate: section.syndicate })}
                      disabled={verifyingKey !== null}
                      className="desk-interactive inline-flex h-7 items-center gap-1 rounded border border-line px-2.5 text-xs text-platinum-dim hover:border-line-strong hover:text-platinum disabled:opacity-50"
                    >
                      {isVerifying ? (
                        <>
                          <RefreshCw size={12} strokeWidth={2} className="animate-spin" aria-hidden />
                          Checking…
                        </>
                      ) : (
                        "Verify top 12"
                      )}
                    </button>
                    {canSync ? (
                      <SyndicateSyncButton
                        syndicate={section.syndicate}
                        urlNames={section.mods.map((mod) => mod.urlName)}
                      />
                    ) : null}
                  </div>
                </div>
                {sectionMods.length === 0 ? (
                  <EmptyState>No augments match this filter.</EmptyState>
                ) : (
                  <TableShell minWidth="720px">
                    <thead>
                      <tr>
                        <Th>Augment</Th>
                        <Th>Frame / Weapon</Th>
                        <Th align="right">Lowest sell</Th>
                        <Th align="right">Buy</Th>
                        <Th align="right">48h med</Th>
                        <Th align="right">48h vol</Th>
                        <Th align="right">Age</Th>
                        <Th align="right">Actions</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {sectionMods.map((mod) => (
                        <Tr key={mod.urlName}>
                          <td className="px-3 py-2">
                            <ItemNameLink
                              urlName={mod.urlName}
                              name={mod.itemName}
                              thumb={mod.thumb}
                            />
                          </td>
                          <td className="px-3 py-2 text-xs text-platinum-dim">
                            {mod.compat ?? "—"}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <SellLadderCell
                              lowestSell={mod.lowestSell}
                              spread={mod.spread}
                              topSells={liveOverrides[mod.urlName]?.topSells}
                            />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <PlatValue value={mod.highestBuy} className="text-platinum-dim" />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <PlatValue
                              value={mod.median48h !== null ? Math.round(mod.median48h) : null}
                              className="text-platinum-dim"
                            />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <VolumeCell volume={mod.volume48h} />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <FreshnessCell
                              scannedAt={mod.scannedAt}
                              isLive={liveUrls.has(mod.urlName)}
                            />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <div className="inline-flex items-center justify-end gap-1">
                              <CopyNameButton value={mod.itemName} />
                              <WfmLink urlName={mod.urlName} itemName={mod.itemName} />
                            </div>
                          </td>
                        </Tr>
                      ))}
                    </tbody>
                  </TableShell>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { Check, EyeOff, RefreshCw, Zap } from "lucide-react";

import { SyndicateSyncButton } from "@/components/SyndicateSyncButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterInput, useTextFilter } from "@/components/ui/FilterInput";
import { ItemNameLink } from "@/components/ui/ItemNameLink";
import { PlatValue } from "@/components/ui/PlatValue";
import { TableShell, Th, Tr } from "@/components/ui/TableShell";
import { WfmLink } from "@/components/ui/WfmLink";
import type { SyndicateSection } from "@/lib/dashboard/types";
import { SYNDICATES, syndicateSlug } from "@/lib/dashboard/syndicates";
import { formatDateTime, formatRelativeTime } from "@/lib/format";

interface LiveOverride {
  lowestSell: number | null;
  highestBuy: number | null;
  scannedAt: string;
}

interface VerifyResponse {
  ok: boolean;
  cached?: boolean;
  error?: string;
  items?: Array<{
    urlName: string;
    lowestSell: number | null;
    highestBuy: number | null;
    scannedAt: string;
  }>;
}

function FreshnessCell({ scannedAt, isLive }: { scannedAt: string | null; isLive: boolean }) {
  if (isLive) {
    return (
      <span
        className="font-display inline-flex items-center gap-1.5 border border-teal/50 bg-teal/12 px-2 py-0.5 text-xs font-bold tracking-wider text-teal uppercase"
        title={formatDateTime(scannedAt)}
      >
        <span className="h-1.5 w-1.5 rotate-45 bg-teal" aria-hidden />
        Live
      </span>
    );
  }
  if (!scannedAt) {
    return <span className="font-mono-num caption-1">—</span>;
  }
  const ageMs = Date.now() - new Date(scannedAt).getTime();
  const isStale = ageMs > 2 * 60 * 60 * 1000;
  return (
    <span
      className={`font-mono-num text-xs ${isStale ? "text-amber" : "text-platinum-dim"}`}
      title={formatDateTime(scannedAt)}
    >
      {formatRelativeTime(scannedAt)}
    </span>
  );
}

function SyndicateTable({
  section,
  liveUrls,
}: {
  section: SyndicateSection;
  liveUrls: ReadonlySet<string>;
}) {
  const { query, setQuery, filtered } = useTextFilter(
    section.mods,
    (mod) => `${mod.itemName} ${mod.urlName} ${mod.compat ?? ""}`,
  );

  return (
    <div className="flex flex-col gap-3">
      <FilterInput
        value={query}
        onChange={setQuery}
        placeholder={`Filter ${section.syndicate} augments…`}
      />
      {filtered.length === 0 ? (
        <EmptyState>
          No mods match &ldquo;{query}&rdquo;.{" "}
          <button
            type="button"
            onClick={() => setQuery("")}
            className="font-semibold text-cyan hover:underline"
          >
            Clear filter
          </button>
        </EmptyState>
      ) : (
        <TableShell minWidth="640px">
          <thead>
            <tr>
              <Th>Augment mod</Th>
              <Th>Warframe / Weapon</Th>
              <Th align="right">Lowest sell</Th>
              <Th align="right">Highest buy</Th>
              <Th align="right">Updated</Th>
              <Th align="right">Link</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((mod) => (
              <Tr key={mod.urlName}>
                <td className="px-4 py-3">
                  <ItemNameLink urlName={mod.urlName} name={mod.itemName} thumb={mod.thumb} />
                </td>
                <td className="px-4 py-3 text-xs text-platinum-dim">{mod.compat ?? "—"}</td>
                <td className="px-4 py-3 text-right">
                  <PlatValue value={mod.lowestSell} className="font-semibold text-platinum" />
                </td>
                <td className="px-4 py-3 text-right">
                  <PlatValue value={mod.highestBuy} className="text-platinum-dim" />
                </td>
                <td className="px-4 py-3 text-right">
                  <FreshnessCell scannedAt={mod.scannedAt} isLive={liveUrls.has(mod.urlName)} />
                </td>
                <td className="px-4 py-3 text-right">
                  <WfmLink urlName={mod.urlName} itemName={mod.itemName} />
                </td>
              </Tr>
            ))}
          </tbody>
        </TableShell>
      )}
    </div>
  );
}

function sortModsBySell(mods: SyndicateSection["mods"]): SyndicateSection["mods"] {
  return [...mods].sort((a, b) => {
    const aSell = a.lowestSell ?? -1;
    const bSell = b.lowestSell ?? -1;
    if (bSell !== aSell) return bSell - aSell;
    return a.itemName.localeCompare(b.itemName);
  });
}

export function SyndicateBrowser({
  sections,
  initialHidden,
  canSync = false,
}: {
  sections: SyndicateSection[];
  initialHidden: string[];
  canSync?: boolean;
}) {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set(initialHidden));
  const [liveOverrides, setLiveOverrides] = useState<Record<string, LiveOverride>>({});
  const [verifyingSlug, setVerifyingSlug] = useState<string | null>(null);
  const [verifyFeedback, setVerifyFeedback] = useState<
    Record<string, { text: string; isError?: boolean }>
  >({});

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
          scannedAt: override.scannedAt,
        };
      });
      return touched ? { ...section, mods: sortModsBySell(mods), unscanned: false } : section;
    });
  }, [sections, liveOverrides]);

  function apply(next: ReadonlySet<string>) {
    setHidden(next);
    const href = next.size === 0 ? "/syndicates" : `/syndicates?hide=${[...next].join(",")}`;
    window.history.replaceState(null, "", href);
  }

  function toggle(slug: string) {
    const next = new Set(hidden);
    if (next.has(slug)) {
      next.delete(slug);
    } else {
      next.add(slug);
    }
    apply(next);
  }

  function focusOnly(slug: string) {
    const others = SYNDICATES.map(syndicateSlug).filter((s) => s !== slug);
    const isAlreadySolo = hidden.size === others.length && !hidden.has(slug);
    apply(isAlreadySolo ? new Set() : new Set(others));
  }

  async function handleVerifyTop(syndicateName: string) {
    const slug = syndicateSlug(syndicateName);
    if (verifyingSlug) return;
    setVerifyingSlug(slug);
    setVerifyFeedback((prev) => {
      const copy = { ...prev };
      delete copy[slug];
      return copy;
    });
    try {
      const res = await fetch("/api/syndicates/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ syndicate: syndicateName }),
      });
      const data = (await res.json()) as VerifyResponse;
      if (!res.ok || !data.ok) {
        setVerifyFeedback((prev) => ({
          ...prev,
          [slug]: { text: data.error ?? "Live check failed", isError: true },
        }));
        return;
      }
      const nextOverrides: Record<string, LiveOverride> = {};
      for (const item of data.items ?? []) {
        nextOverrides[item.urlName] = {
          lowestSell: item.lowestSell,
          highestBuy: item.highestBuy,
          scannedAt: item.scannedAt,
        };
      }
      setLiveOverrides((prev) => ({ ...prev, ...nextOverrides }));
      setVerifyFeedback((prev) => ({
        ...prev,
        [slug]: {
          text: data.cached ? "Fresh (<60s)" : `Verified ${data.items?.length ?? 0} live`,
        },
      }));
    } catch {
      setVerifyFeedback((prev) => ({
        ...prev,
        [slug]: { text: "Network error — try again", isError: true },
      }));
    } finally {
      setVerifyingSlug(null);
    }
  }

  const allHidden = hidden.size === SYNDICATES.length;
  const visible = mergedSections.filter((section) => !hidden.has(syndicateSlug(section.syndicate)));

  return (
    <div className="flex flex-col gap-6">
      {/* 6-Syndicate Chamfered Comparison Matrix */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {mergedSections.map((section) => {
          const slug = syndicateSlug(section.syndicate);
          const topMod = section.mods[0];
          const isHidden = hidden.has(slug);
          return (
            <div
              key={slug}
              className={`p-px wf-chamfer ${isHidden ? "bg-line opacity-55" : "bg-line-strong hover:bg-cyan/70"}`}
            >
              <button
                type="button"
                onClick={() => focusOnly(slug)}
                className="desk-interactive flex w-full items-center justify-between gap-3 bg-void-raised p-4 text-left wf-chamfer hover:bg-void-panel"
              >
                <div className="min-w-0">
                  <div className="label-1 text-cyan">{section.syndicate}</div>
                  <div className="title-1 mt-1 truncate">
                    {topMod?.itemName ?? "No priced mods yet"}
                  </div>
                  <div className="caption-1 mt-0.5 truncate">
                    {topMod?.compat ? `${topMod.compat} · ` : ""}
                    {section.mods.length} augments
                  </div>
                </div>
                <PlatValue
                  value={topMod?.lowestSell ?? null}
                  className="shrink-0 border border-cyan/45 bg-cyan/10 px-2.5 py-1 text-base font-bold text-platinum"
                />
              </button>
            </div>
          );
        })}
      </div>

      {/* Multi-select visibility bar */}
      <div className="flex flex-wrap items-center gap-2 border border-line-strong bg-void-raised p-4">
        <span className="label-1">Syndicates</span>
        {SYNDICATES.map((name) => {
          const slug = syndicateSlug(name);
          const isHidden = hidden.has(slug);
          return (
            <button
              key={slug}
              type="button"
              onClick={() => toggle(slug)}
              aria-pressed={!isHidden}
              title={isHidden ? `Show ${name}` : `Hide ${name}`}
              className={`desk-interactive font-display inline-flex min-h-9 items-center gap-1.5 px-3 py-1 text-xs font-bold tracking-wider uppercase wf-chamfer-sm ${
                isHidden
                  ? "border border-line bg-void-inset text-platinum-faint line-through hover:text-platinum-dim"
                  : "bg-cyan text-void hover:bg-cyan-bright"
              }`}
            >
              {isHidden ? <EyeOff size={13} strokeWidth={1.75} aria-hidden /> : null}
              {name}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => apply(allHidden ? new Set() : new Set(SYNDICATES.map(syndicateSlug)))}
          className="desk-interactive font-display inline-flex min-h-9 items-center border border-line-strong bg-void-inset px-3 py-1 text-xs font-bold tracking-wider text-platinum-dim uppercase hover:border-cyan hover:text-cyan"
        >
          {allHidden ? "Show all" : "Hide all"}
        </button>
      </div>

      {visible.length === 0 ? (
        <EmptyState>
          All syndicates are hidden.{" "}
          <button
            type="button"
            onClick={() => apply(new Set())}
            className="font-semibold text-cyan hover:underline"
          >
            Show all syndicates
          </button>
        </EmptyState>
      ) : (
        visible.map((section) => {
          const slug = syndicateSlug(section.syndicate);
          const isVerifying = verifyingSlug === slug;
          const feedback = verifyFeedback[slug];
          return (
            <section key={section.syndicate} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-baseline gap-2.5">
                  <h2 className="heading-2">{section.syndicate}</h2>
                  <span className="font-mono-num caption-1">{section.mods.length} augments</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {feedback ? (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium ${
                        feedback.isError ? "text-red" : "text-teal"
                      }`}
                    >
                      {feedback.isError ? null : <Check size={13} strokeWidth={1.75} aria-hidden />}
                      {feedback.text}
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => handleVerifyTop(section.syndicate)}
                    disabled={verifyingSlug !== null}
                    className="desk-interactive font-display inline-flex min-h-9 items-center gap-1.5 border border-teal/50 bg-teal/12 px-3 py-1.5 text-xs font-bold tracking-wider text-teal uppercase wf-chamfer-sm hover:bg-teal/20 disabled:opacity-50"
                  >
                    {isVerifying ? (
                      <>
                        <RefreshCw size={13} strokeWidth={1.75} className="animate-spin" aria-hidden />
                        Checking top 12…
                      </>
                    ) : (
                      <>
                        <Zap size={13} strokeWidth={1.75} aria-hidden />
                        Verify top 12 live
                      </>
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
              {section.unscanned ? (
                <p className="caption-1 border border-line bg-void-raised px-4 py-3">
                  Not scanned yet — select Verify top 12 live or wait for the next 10-minute refresh.
                </p>
              ) : null}
              <SyndicateTable section={section} liveUrls={liveUrls} />
            </section>
          );
        })
      )}
    </div>
  );
}

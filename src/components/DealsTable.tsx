"use client";

import { CopyWhisperButton } from "@/components/ui/CopyWhisperButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterInput, useTextFilter } from "@/components/ui/FilterInput";
import { ItemNameLink } from "@/components/ui/ItemNameLink";
import { PlatValue } from "@/components/ui/PlatValue";
import { RecBadge } from "@/components/ui/RecBadge";
import { TableShell, Th, Tr } from "@/components/ui/TableShell";
import { WfmLink } from "@/components/ui/WfmLink";
import type { DealMode, DealRow } from "@/lib/dashboard/types";
import { formatDateTime, formatRelativeTime, formatVolume } from "@/lib/format";

export function DealsTable({ rows, mode }: { rows: DealRow[]; mode: DealMode }) {
  const { query, setQuery, filtered } = useTextFilter(
    rows,
    (row) => `${row.itemName} ${row.urlName} ${row.sellerName ?? ""}`,
  );

  if (rows.length === 0) {
    return (
      <EmptyState>
        {mode === "live"
          ? "No underpriced in-game listings appeared in the last couple minutes of live orders. Refresh shortly or switch to Cheap (48h avg)."
          : `No liquid ${mode === "cheap" ? "discounts" : mode === "spike" ? "price spikes" : "spreads"} match this filter right now.`}
      </EmptyState>
    );
  }

  const isLiveMode = mode === "live";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterInput value={query} onChange={setQuery} placeholder="Filter items or sellers…" />
        <span className="font-mono-num caption-1">
          {filtered.length} {filtered.length === 1 ? "listing" : "listings"}
        </span>
      </div>
      {filtered.length === 0 ? (
        <EmptyState>
          No items match &ldquo;{query}&rdquo;.{" "}
          <button
            type="button"
            onClick={() => setQuery("")}
            className="font-semibold text-cyan hover:underline"
          >
            Clear filter
          </button>
        </EmptyState>
      ) : (
        <TableShell>
          <thead>
            <tr>
              <Th>Item</Th>
              <Th align="right">{isLiveMode ? "Live ask" : "Lowest ask"}</Th>
              <Th align="right">{mode === "spread" ? "Spread" : "48h avg"}</Th>
              <Th align="right">{mode === "spread" ? "vs 48h avg" : "Difference"}</Th>
              <Th align="right">Vol 48h</Th>
              <Th>{isLiveMode ? "Seller" : "Call"}</Th>
              <Th align="right">{isLiveMode ? "Posted" : "Scanned"}</Th>
              <Th align="right">Action</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => {
              const isCheap = row.diffPct !== null && row.diffPct < 0;
              const isSpike = row.diffPct !== null && row.diffPct > 0;
              const diffColor = isCheap
                ? "text-teal"
                : isSpike
                  ? "text-red"
                  : "text-platinum-dim";

              return (
                <Tr key={`${row.urlName}-${row.sellerName ?? ""}`}>
                  <td className="px-4 py-3">
                    <ItemNameLink urlName={row.urlName} name={row.itemName} thumb={row.thumb} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <PlatValue value={row.lowestSell} className="font-semibold text-platinum" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <PlatValue
                      value={mode === "spread" ? row.spread : row.median48h}
                      className="text-platinum-dim"
                    />
                  </td>
                  <td className={`font-mono-num px-4 py-3 text-right font-semibold ${diffColor}`}>
                    {row.diffPct !== null && row.diffPlat !== null
                      ? `${row.diffPct > 0 ? "+" : ""}${row.diffPct}% (${row.diffPlat > 0 ? "+" : ""}${row.diffPlat}p)`
                      : "—"}
                  </td>
                  <td className="font-mono-num px-4 py-3 text-right text-platinum-dim">
                    {formatVolume(row.volume48h)}
                  </td>
                  <td className="px-4 py-3">
                    {isLiveMode && row.sellerName ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-platinum-dim">
                        <span className="h-1.5 w-1.5 rounded-full bg-teal" aria-hidden />
                        {row.sellerName}
                      </span>
                    ) : (
                      <RecBadge recommendation={row.call} />
                    )}
                  </td>
                  <td
                    className="font-mono-num caption-1 px-4 py-3 text-right"
                    title={formatDateTime(row.scannedAt)}
                  >
                    {formatRelativeTime(row.scannedAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {row.whisper ? <CopyWhisperButton whisper={row.whisper} compact /> : null}
                      <WfmLink urlName={row.urlName} itemName={row.itemName} />
                    </div>
                  </td>
                </Tr>
              );
            })}
          </tbody>
        </TableShell>
      )}
    </div>
  );
}

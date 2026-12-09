"use client";

import { RemoveWatchlistButton } from "@/components/WatchlistForms";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterInput, useTextFilter } from "@/components/ui/FilterInput";
import { ItemNameLink } from "@/components/ui/ItemNameLink";
import { PlatValue } from "@/components/ui/PlatValue";
import { TableShell, Th, Tr } from "@/components/ui/TableShell";
import type { WatchlistRow } from "@/lib/dashboard/types";
import { formatDateTime, formatItemName, formatPercent } from "@/lib/format";

export function WatchlistTable({ rows }: { rows: WatchlistRow[] }) {
  const { query, setQuery, filtered } = useTextFilter(
    rows,
    (row) => `${row.itemName ?? ""} ${row.urlName}`,
  );

  if (rows.length === 0) {
    return (
      <EmptyState>No pins yet. Search an item above or paste a warframe.market slug.</EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterInput value={query} onChange={setQuery} placeholder="Filter pins…" />
        <span className="font-mono-num caption-1">
          {filtered.length} {filtered.length === 1 ? "pin" : "pins"}
        </span>
      </div>
      {filtered.length === 0 ? (
        <EmptyState>
          No pins match &ldquo;{query}&rdquo;.{" "}
          <button
            type="button"
            onClick={() => setQuery("")}
            className="font-semibold text-gold hover:underline"
          >
            Clear filter
          </button>
        </EmptyState>
      ) : (
        <TableShell>
          <thead>
            <tr>
              <Th>Item</Th>
              <Th align="right">Sell</Th>
              <Th align="right">Spread</Th>
              <Th align="right">ROI</Th>
              <Th align="right">Scanned</Th>
              <Th align="right">Pinned</Th>
              <Th align="right">Remove</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <Tr key={row.urlName}>
                <td className="px-4 py-3">
                  {row.isOrphan ? (
                    <ItemNameLink
                      urlName={row.urlName}
                      name={formatItemName(row.urlName)}
                      thumb={row.thumb}
                      orphan
                    />
                  ) : (
                    <ItemNameLink
                      urlName={row.urlName}
                      name={row.itemName ?? row.urlName}
                      thumb={row.thumb}
                    />
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <PlatValue value={row.lowestSell} className="text-platinum-dim" />
                </td>
                <td className="px-4 py-3 text-right">
                  <PlatValue value={row.spread} className="font-semibold text-platinum" />
                </td>
                <td className="font-mono-num px-4 py-3 text-right font-semibold text-teal">
                  {formatPercent(row.roiPct)}
                </td>
                <td className="font-mono-num caption-1 px-4 py-3 text-right">
                  {formatDateTime(row.scannedAt)}
                </td>
                <td className="font-mono-num caption-1 px-4 py-3 text-right">
                  {formatDateTime(row.pinnedAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <RemoveWatchlistButton urlName={row.urlName} />
                </td>
              </Tr>
            ))}
          </tbody>
        </TableShell>
      )}
    </div>
  );
}

"use client";

import { EmptyState } from "@/components/ui/EmptyState";
import { FilterInput, useTextFilter } from "@/components/ui/FilterInput";
import { ItemNameLink } from "@/components/ui/ItemNameLink";
import { PlatValue } from "@/components/ui/PlatValue";
import { TableShell, Th, Tr } from "@/components/ui/TableShell";
import { WfmLink } from "@/components/ui/WfmLink";
import type { OpportunityRow } from "@/lib/dashboard/types";
import { formatDateTime, formatPercent, formatVolume } from "@/lib/format";
import { nextSellPrice } from "@/lib/market/spread";

export function OpportunitiesTable({ rows }: { rows: OpportunityRow[] }) {
  const { query, setQuery, filtered } = useTextFilter(
    rows,
    (row) => `${row.itemName} ${row.urlName}`,
  );

  if (rows.length === 0) {
    return (
      <EmptyState>
        No flips clear the spread and ROI bar yet. Wait for the next scan.
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <FilterInput value={query} onChange={setQuery} placeholder="Filter flips…" />
      {filtered.length === 0 ? (
        <EmptyState>
          No flips match &ldquo;{query}&rdquo;.{" "}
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
              <Th align="right">Sell</Th>
              <Th align="right">Next</Th>
              <Th align="right">Spread</Th>
              <Th align="right">ROI</Th>
              <Th align="right">Vol 48h</Th>
              <Th align="right">Scanned</Th>
              <Th align="right">Link</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <Tr key={row.urlName}>
                <td className="px-4 py-3">
                  <ItemNameLink urlName={row.urlName} name={row.itemName} thumb={row.thumb} />
                </td>
                <td className="px-4 py-3 text-right">
                  <PlatValue value={row.lowestSell} className="text-platinum-dim" />
                </td>
                <td className="px-4 py-3 text-right">
                  <PlatValue
                    value={nextSellPrice(row.lowestSell, row.spread)}
                    className="text-platinum-dim"
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <PlatValue value={row.spread} className="font-semibold text-platinum" />
                </td>
                <td className="font-mono-num px-4 py-3 text-right font-semibold text-teal">
                  {formatPercent(row.roiPct)}
                </td>
                <td className="font-mono-num px-4 py-3 text-right text-platinum-dim">
                  {formatVolume(row.volume48h)}
                </td>
                <td className="font-mono-num caption-1 px-4 py-3 text-right">
                  {formatDateTime(row.scannedAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <WfmLink urlName={row.urlName} itemName={row.itemName} />
                </td>
              </Tr>
            ))}
          </tbody>
        </TableShell>
      )}
    </div>
  );
}

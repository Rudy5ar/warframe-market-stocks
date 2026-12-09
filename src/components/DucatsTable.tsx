"use client";

import { EmptyState } from "@/components/ui/EmptyState";
import { FilterInput, useTextFilter } from "@/components/ui/FilterInput";
import { ItemNameLink } from "@/components/ui/ItemNameLink";
import { DucatValue, PlatValue } from "@/components/ui/PlatValue";
import { RecBadge } from "@/components/ui/RecBadge";
import { TableShell, Th, Tr } from "@/components/ui/TableShell";
import { WfmLink } from "@/components/ui/WfmLink";
import type { DucatBoardRow } from "@/lib/dashboard/types";
import { formatDateTime, formatVolume } from "@/lib/format";

export function DucatsTable({ rows }: { rows: DucatBoardRow[] }) {
  const { query, setQuery, filtered } = useTextFilter(
    rows,
    (row) => `${row.itemName} ${row.urlName} ${row.ducats}`,
  );

  if (rows.length === 0) {
    return (
      <EmptyState>
        No ducat parts loaded for this filter. Prices populate after the next scan.
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterInput value={query} onChange={setQuery} placeholder="Filter prime parts…" />
        <span className="font-mono-num caption-1">
          {filtered.length} {filtered.length === 1 ? "part" : "parts"}
        </span>
      </div>
      {filtered.length === 0 ? (
        <EmptyState>
          No parts match &ldquo;{query}&rdquo;.{" "}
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
              <Th>Prime part</Th>
              <Th align="right">Ducats</Th>
              <Th align="right">Lowest ask</Th>
              <Th align="right">Ducats / Plat</Th>
              <Th>Call</Th>
              <Th align="right">Vol 48h</Th>
              <Th align="right">Scanned</Th>
              <Th align="right">Link</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => {
              const dppTone =
                row.recommendation === "junk"
                  ? "text-teal"
                  : row.recommendation === "sell"
                    ? "text-gold"
                    : "text-platinum-dim";

              return (
                <Tr key={row.urlName}>
                  <td className="px-4 py-3">
                    <ItemNameLink urlName={row.urlName} name={row.itemName} thumb={row.thumb} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DucatValue value={row.ducats} className="text-platinum-dim" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <PlatValue value={row.lowestSell} className="font-semibold text-platinum" />
                  </td>
                  <td className={`font-mono-num px-4 py-3 text-right font-semibold ${dppTone}`}>
                    {row.ducatsPerPlat !== null ? `${row.ducatsPerPlat.toFixed(1)} d/p` : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <RecBadge recommendation={row.recommendation} />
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
              );
            })}
          </tbody>
        </TableShell>
      )}
    </div>
  );
}

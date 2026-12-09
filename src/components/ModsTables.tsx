"use client";

import { RemoveModStashButton } from "@/components/ModStashForms";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterInput, useTextFilter } from "@/components/ui/FilterInput";
import { ItemNameLink } from "@/components/ui/ItemNameLink";
import { PlatValue } from "@/components/ui/PlatValue";
import { RecBadge } from "@/components/ui/RecBadge";
import { TableShell, Th, Tr } from "@/components/ui/TableShell";
import { WfmLink } from "@/components/ui/WfmLink";
import type { MarketableModRow, ModStashRow } from "@/lib/dashboard/types";
import { formatDateTime, formatVolume } from "@/lib/format";

export function StashTable({ rows }: { rows: ModStashRow[] }) {
  const { query, setQuery, filtered } = useTextFilter(
    rows,
    (row) => `${row.itemName ?? ""} ${row.urlName}`,
  );

  if (rows.length === 0) {
    return (
      <EmptyState>Stash is empty. Add excess rare mods you are tempted to dissolve.</EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterInput value={query} onChange={setQuery} placeholder="Filter stash…" />
        <span className="font-mono-num caption-1">
          {filtered.length} {filtered.length === 1 ? "mod" : "mods"}
        </span>
      </div>
      {filtered.length === 0 ? (
        <EmptyState>
          No mods match &ldquo;{query}&rdquo;.{" "}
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
              <Th>Mod</Th>
              <Th align="right">Qty</Th>
              <Th align="right">Sell</Th>
              <Th align="right">Endo</Th>
              <Th>Call</Th>
              <Th align="right">Vol 48h</Th>
              <Th align="right">Scanned</Th>
              <Th align="right">Action</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <Tr key={row.urlName}>
                <td className="px-4 py-3">
                  <ItemNameLink
                    urlName={row.urlName}
                    name={row.itemName ?? row.urlName}
                    thumb={row.thumb}
                    orphan={row.isOrphan}
                  />
                </td>
                <td className="font-mono-num px-4 py-3 text-right text-platinum-dim">
                  {row.quantity}
                </td>
                <td className="px-4 py-3 text-right">
                  <PlatValue value={row.lowestSell} className="font-semibold text-platinum" />
                </td>
                <td className="font-mono-num px-4 py-3 text-right text-platinum-dim">
                  {row.endo !== null ? row.endo : "—"}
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
                  <div className="inline-flex items-center justify-end gap-2">
                    <WfmLink urlName={row.urlName} itemName={row.itemName ?? row.urlName} />
                    <RemoveModStashButton urlName={row.urlName} />
                  </div>
                </td>
              </Tr>
            ))}
          </tbody>
        </TableShell>
      )}
    </div>
  );
}

export function DiscoveryTable({ rows }: { rows: MarketableModRow[] }) {
  const { query, setQuery, filtered } = useTextFilter(
    rows,
    (row) => `${row.itemName} ${row.urlName} ${row.rarity ?? ""}`,
  );

  if (rows.length === 0) {
    return (
      <EmptyState>
        No fodder mods in the catalog yet. Add known mods to your stash, or wait until the item
        list is synced.
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterInput value={query} onChange={setQuery} placeholder="Filter fodder…" />
        <span className="font-mono-num caption-1">
          {filtered.length} {filtered.length === 1 ? "mod" : "mods"}
        </span>
      </div>
      {filtered.length === 0 ? (
        <EmptyState>
          No mods match &ldquo;{query}&rdquo;.{" "}
          <button
            type="button"
            onClick={() => setQuery("")}
            className="font-semibold text-gold hover:underline"
          >
            Clear filter
          </button>
        </EmptyState>
      ) : (
        <TableShell minWidth="640px">
          <thead>
            <tr>
              <Th>Mod</Th>
              <Th>Rarity</Th>
              <Th align="right">Sell</Th>
              <Th align="right">Endo</Th>
              <Th>Call</Th>
              <Th align="right">Vol 48h</Th>
              <Th align="right">Link</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <Tr key={row.urlName}>
                <td className="px-4 py-3">
                  <ItemNameLink urlName={row.urlName} name={row.itemName} thumb={row.thumb} />
                </td>
                <td className="caption-1 px-4 py-3 capitalize">{row.rarity ?? "—"}</td>
                <td className="px-4 py-3 text-right">
                  <PlatValue value={row.lowestSell} className="font-semibold text-platinum" />
                </td>
                <td className="font-mono-num px-4 py-3 text-right text-platinum-dim">
                  {row.endo !== null ? row.endo : "—"}
                </td>
                <td className="px-4 py-3">
                  <RecBadge recommendation={row.recommendation} />
                </td>
                <td className="font-mono-num px-4 py-3 text-right text-platinum-dim">
                  {formatVolume(row.volume48h)}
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

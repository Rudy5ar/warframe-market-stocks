"use client";

import { EmptyState } from "@/components/ui/EmptyState";
import { FilterInput, useTextFilter } from "@/components/ui/FilterInput";
import { PlatValue } from "@/components/ui/PlatValue";
import { TableShell, Th, Tr } from "@/components/ui/TableShell";
import type { RelicBoardRow } from "@/lib/dashboard/types";

export function RelicsTable({ rows }: { rows: RelicBoardRow[] }) {
  const { query, setQuery, filtered } = useTextFilter(
    rows,
    (row) => `${row.name} ${row.era} ${row.vaulted ? "vaulted" : "available"}`,
  );

  if (rows.length === 0) {
    return <EmptyState>No relics match these filters.</EmptyState>;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterInput value={query} onChange={setQuery} placeholder="Filter relics…" />
        <span className="font-mono-num caption-1">
          {filtered.length} {filtered.length === 1 ? "relic" : "relics"}
        </span>
      </div>
      {filtered.length === 0 ? (
        <EmptyState>
          No relics match &ldquo;{query}&rdquo;.{" "}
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
              <Th>Relic</Th>
              <Th>Era</Th>
              <Th align="right">Intact EV</Th>
              <Th align="right">Radiant EV</Th>
              <Th align="right">Priced</Th>
              <Th align="right">Vault</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <Tr key={row.name}>
                <td className="px-4 py-3 font-medium text-platinum">{row.name}</td>
                <td className="px-4 py-3 text-platinum-dim">{row.era}</td>
                <td className="px-4 py-3 text-right">
                  <PlatValue value={row.intactEv} className="text-platinum-dim" />
                </td>
                <td className="px-4 py-3 text-right">
                  <PlatValue value={row.radiantEv} className="font-semibold text-gold" />
                </td>
                <td className="font-mono-num caption-1 px-4 py-3 text-right">
                  {row.pricedDrops}/{row.totalDrops}
                </td>
                <td className="px-4 py-3 text-right">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      row.vaulted ? "text-platinum-faint" : "text-cyan"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        row.vaulted ? "bg-platinum-faint/60" : "bg-cyan"
                      }`}
                      aria-hidden
                    />
                    {row.vaulted ? "Vaulted" : "Available"}
                  </span>
                </td>
              </Tr>
            ))}
          </tbody>
        </TableShell>
      )}
    </div>
  );
}

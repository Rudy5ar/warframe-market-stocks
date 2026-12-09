"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";

export function FilterInput({
  value,
  onChange,
  placeholder = "Filter…",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative w-full max-w-xs">
      <Search
        size={14}
        strokeWidth={1.75}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-platinum-faint"
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="desk-interactive h-10 w-full rounded border border-line bg-void-inset pr-8 pl-9 text-sm text-platinum placeholder:text-platinum-faint hover:border-line-strong focus:border-gold"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear filter"
          className="desk-interactive absolute top-1/2 right-1.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-platinum-faint hover:bg-void-panel hover:text-platinum"
        >
          <X size={14} strokeWidth={1.75} aria-hidden />
        </button>
      ) : null}
    </div>
  );
}

export function useTextFilter<T>(rows: T[], haystack: (row: T) => string) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const filtered = q ? rows.filter((row) => haystack(row).toLowerCase().includes(q)) : rows;
  return { query, setQuery, filtered };
}

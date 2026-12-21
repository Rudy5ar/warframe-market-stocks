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
    <div className="relative w-full max-w-[240px]">
      <Search
        size={13}
        strokeWidth={1.75}
        className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-platinum-faint"
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="desk-interactive h-8 w-full rounded border border-line bg-void-inset pr-7 pl-8 text-xs text-platinum placeholder:text-platinum-faint hover:border-line-strong focus:border-cyan/70 focus:outline-none"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear filter"
          className="desk-interactive absolute top-1/2 right-1 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-platinum-faint hover:text-platinum"
        >
          <X size={13} strokeWidth={1.75} aria-hidden />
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

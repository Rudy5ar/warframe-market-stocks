"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyNameButton({
  value,
  label = "Copy",
  title,
}: {
  value: string;
  label?: string;
  title?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failure in restricted contexts.
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      title={title ?? `Copy "${value}" to search in-game`}
      aria-label={`Copy ${value}`}
      className={`desk-interactive inline-flex h-7 items-center gap-1 rounded border px-2 text-xs font-medium ${
        copied
          ? "border-teal/40 bg-teal/10 text-teal"
          : "border-line bg-void-inset text-platinum-dim hover:border-line-strong hover:text-platinum"
      }`}
    >
      {copied ? (
        <>
          <Check size={12} strokeWidth={2.25} aria-hidden />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy size={12} strokeWidth={1.75} aria-hidden />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

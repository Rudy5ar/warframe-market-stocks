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
      className={`desk-interactive inline-flex min-h-8 items-center gap-1 rounded px-2 py-1 text-xs font-medium ${
        copied
          ? "bg-teal/15 text-teal"
          : "bg-void-inset text-platinum-dim hover:bg-void-panel hover:text-cyan"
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
